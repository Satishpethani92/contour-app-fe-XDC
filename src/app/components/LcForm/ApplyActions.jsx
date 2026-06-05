/* eslint-disable default-case */
import { compose } from '@reduxjs/toolkit';
import { FormBase } from 'Containers/Common/FormBase';
import { Row } from 'Layouts';
import { get, isNil } from 'lodash';
import moment from 'moment';
import { LcPipe } from 'Pipes';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { withRouter } from 'react-router-dom';
import {
  browserService,
  commentService,
  discardService,
  httpService,
  lcService,
  loadingService,
  Logger,
  uploadFiles,
  userService
} from 'Services';
import { $expose } from 'Tools';

import { DC_FORM_VALIDATION_ERROR } from '../../constant/DcForm';
import { ENDORSED_BY_BENEFICIARY } from '../../convert/constants';
import Accordion from '../Common/Accordion';
import Disclaimer from '../Common/Disclaimer';

import { AnyBankOption } from './constant';
import { TYPE_CREDIT } from './sections/AvailableBySection/constants';
import { guessAvailableBy } from './utils';

import { handleAsyncWorkflow } from 'src/appv2/services/draft';
import { withBNOCacheAlert } from 'src/appv2/modules/app';
import { checkIfTransportDocumentIncomplete } from 'src/app/utils/common';
import autobind from 'src/app/decorators/autobind';

class ApplyActions extends FormBase {
  constructor(props) {
    super(props);
    this.state = {
      itemsRequired: [
        'expiryDate',
        'placePresentation',
        'applicableRules',
        'amount',
        'typeCredit',
        'goods',
        'confirmation',

        'parties.applicant',
        'parties.beneficiary',
        'parties.issuer',
        'parties.advisingBank',

        'partyAddresses.applicant',
        'partyAddresses.beneficiary',
        'partyAddresses.issuer',
        'partyAddresses.advisingBank'
      ],
      itemsRequiredWithLooseValidation: [
        'parties.applicant',
        'parties.beneficiary',
        'parties.issuer'
      ],
      comment: null,
      error: false,
      errorMessage: null,
      loading: false,
      showDisclaimer: false
    };
    this.commentTextarea = React.createRef();
    $expose('applyActions', this);
  }

  doubleConfirm =
    (
      callback = () => {},
      {
        validator,
        isShowValidationErrorsInPreview,
        flexibleWorkflowHint,
        isLooseValidation,
        showDisclaimer = false
      } = {}
    ) =>
    () => {
      this.props.onValidationErrors(new Map(), false);
      const isFlexibleWorkflow = get(
        this.props,
        'formInput.isFlexibleWorkflow',
        false
      );

      if (isFlexibleWorkflow && flexibleWorkflowHint) {
        this.props.setHintMessage(flexibleWorkflowHint);
      }

      if (validator && typeof validator === 'function') {
        if (isFlexibleWorkflow || isLooseValidation) {
          if (isShowValidationErrorsInPreview) {
            if (!validator(true)) {
              // in flexible, block the flow if it cannot pass loose validation
              browserService.scrollToTop();
              return;
            }

            // in flexible app send to bene/iss flow,
            // validate strictly, but don't block the flow for notification purpose
            validator(false);
          } else if (!validator()) {
            browserService.scrollToTop();
            return;
          }
        } else {
          if (!validator()) {
            browserService.scrollToTop();
            return;
          }
        }
      }
      this.props.setCallback(callback);
      this.props.changeForm(this.props.form + ':preview');
      this.setState({ showDisclaimer });
      browserService.scrollToTop();
    };

  cancelEdit = prevFormName => {
    this.props.onValidationErrors(new Map(), false);
    this.toggleFormEditing(prevFormName, true);
  };

  triggerCallback = () => {
    this.props.callback();
    browserService.scrollToTop();
  };

  revokeConfirm = () => {
    const form = this.props.form.split(':')[0];
    this.props.setCallback(null);
    this.props.changeForm(form);
    this.props.setHintMessage(null);
    this.setState({ showDisclaimer: false });
    browserService.scrollToTop();
  };

  toggleFormEditing = async (formName, isReset) => {
    if (isReset) {
      await this.props.onFormInputChange(this.props.formInputBefore);
      this.props.onFileChange(this.props.formInputBefore?.attachments || []);
      this.props.reset(true);
    }

    this.props.changeForm(formName);
    browserService.scrollToTop();
  };

  setError = (errorObject, callback) => {
    if (this.props.onError && typeof this.props.onError === 'function') {
      this.props.onError(errorObject.errorMessage, callback);
    }
  };

  setComment = event => {
    this.setState({
      comment: event.target.value
    });
  };

  uploadFiles = async files => {
    if (!files.length) {
      return [];
    }

    const data = await uploadFiles('attachments', files);
    return get(data, 'files');
  };

  pushErrorMap = (destMap, fieldName, error) => {
    if (destMap.get(fieldName)) {
      destMap.get(fieldName).add(error);
    } else {
      destMap.set(fieldName, new Set([error]));
    }
  };

  validateForm = (content, isLooseValidation = false) => {
    const errorMap = new Map();
    const itemsRequired = isLooseValidation
      ? this.state.itemsRequiredWithLooseValidation
      : this.state.itemsRequired;

    itemsRequired.forEach(key => {
      let value = get(content, key);
      if (key === 'typeCredit') {
        // for backward compatibility
        const singleTypeCredit = get(content, 'typeCredit');
        const multipleTypeCredit = get(content, 'typeCredits');

        if (
          isNil(singleTypeCredit) &&
          !(Array.isArray(multipleTypeCredit) && multipleTypeCredit.length > 0)
        ) {
          this.pushErrorMap(
            errorMap,
            'typeCredit',
            DC_FORM_VALIDATION_ERROR.REQUIRED
          );
        }
      } else if (isNil(value) || value === '') {
        this.pushErrorMap(errorMap, key, DC_FORM_VALIDATION_ERROR.REQUIRED);
      }
    });

    //Add error for transport document empty
    const isTransportDocumentIncomplete =
      checkIfTransportDocumentIncomplete(content);

    isTransportDocumentIncomplete &&
      this.pushErrorMap(
        errorMap,
        'documentsRequired',
        DC_FORM_VALIDATION_ERROR.REQUIRED
      );

    if (Array.isArray(content.otherDocumentsRequired)) {
      const invalidOtherDocumentsRequired = content.otherDocumentsRequired.find(
        it => !it.documentType
      );
      const otherDocumentSet = new Set(
        content.otherDocumentsRequired.map(it => it.documentType)
      );
      const hasDuplicatedOtherDocument =
        otherDocumentSet.size < content.otherDocumentsRequired.length;
      if (invalidOtherDocumentsRequired) {
        this.pushErrorMap(
          errorMap,
          'otherDocumentsRequired',
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      }
      if (hasDuplicatedOtherDocument) {
        this.pushErrorMap(
          errorMap,
          'otherDocumentsRequired',
          DC_FORM_VALIDATION_ERROR.DUPLICATED_OTHER_DOCUMENTS
        );
      }
    }

    if (!isLooseValidation) {
      const availableBy = guessAvailableBy(
        content.typeCredit,
        content.availableBy,
        content.deferredPaymentDetails,
        content.draftsAt,
        content.parties.drawee,
        content.partyAddresses.drawee
      );
      switch (content.typeCredit) {
        case TYPE_CREDIT.DEFERRED_PAYMENT:
          if (!content.deferredPaymentDetails) {
            this.pushErrorMap(
              errorMap,
              'deferredPaymentDetails',
              DC_FORM_VALIDATION_ERROR.REQUIRED
            );
          }
          break;
        case TYPE_CREDIT.ACCEPTANCE:
          if (!content.draftsAt) {
            this.pushErrorMap(
              errorMap,
              'draftsAt',
              DC_FORM_VALIDATION_ERROR.REQUIRED
            );
          }
          if (!content.parties.drawee) {
            this.pushErrorMap(
              errorMap,
              'parties.drawee',
              DC_FORM_VALIDATION_ERROR.REQUIRED
            );
          }
          if (!content.partyAddresses.drawee) {
            this.pushErrorMap(
              errorMap,
              'partyAddresses.drawee',
              DC_FORM_VALIDATION_ERROR.REQUIRED
            );
          }
          break;
        case TYPE_CREDIT.NEGOTIABLE_CREDIT:
          if (availableBy === TYPE_CREDIT.DEFERRED_PAYMENT) {
            if (!content.deferredPaymentDetails) {
              this.pushErrorMap(
                errorMap,
                'deferredPaymentDetails',
                DC_FORM_VALIDATION_ERROR.REQUIRED
              );
            }
          } else if (availableBy === TYPE_CREDIT.ACCEPTANCE) {
            if (!content.draftsAt) {
              this.pushErrorMap(
                errorMap,
                'draftsAt',
                DC_FORM_VALIDATION_ERROR.REQUIRED
              );
            }
            if (!content.parties.drawee) {
              this.pushErrorMap(
                errorMap,
                'parties.drawee',
                DC_FORM_VALIDATION_ERROR.REQUIRED
              );
            }
            if (!content.partyAddresses.drawee) {
              this.pushErrorMap(
                errorMap,
                'partyAddresses.drawee',
                DC_FORM_VALIDATION_ERROR.REQUIRED
              );
            }
          } else if (
            !content.deferredPaymentDetails &&
            !(
              content.draftsAt &&
              content.parties.drawee &&
              content.partyAddresses.drawee
            )
          ) {
            throw new Error(
              'Negotiable credit does not have a valid available by value'
            );
          }
      }

      if (Array.isArray(content.typeCredits)) {
        /* eslint-disable no-prototype-builtins */
        content.typeCredits.forEach(({ typeCredit, availableCreditsProps }) => {
          if (
            [
              TYPE_CREDIT.DEFERRED_PAYMENT,
              TYPE_CREDIT.NEGOTIABLE_CREDIT
            ].includes(typeCredit)
          ) {
            if (
              availableCreditsProps?.hasOwnProperty('deferredPaymentDetails') &&
              !availableCreditsProps.deferredPaymentDetails
            ) {
              this.pushErrorMap(
                errorMap,
                `typeCredits.${typeCredit}.availableCreditsProps.deferredPaymentDetails`,
                DC_FORM_VALIDATION_ERROR.REQUIRED
              );
            }
          }

          if (
            [TYPE_CREDIT.ACCEPTANCE, TYPE_CREDIT.NEGOTIABLE_CREDIT].includes(
              typeCredit
            )
          ) {
            if (
              availableCreditsProps?.hasOwnProperty('draftsAt') &&
              !availableCreditsProps.draftsAt
            ) {
              this.pushErrorMap(
                errorMap,
                `typeCredits.${typeCredit}.availableCreditsProps.draftsAt`,
                DC_FORM_VALIDATION_ERROR.REQUIRED
              );
            }
            if (
              availableCreditsProps?.hasOwnProperty('drawee') &&
              !availableCreditsProps.drawee
            ) {
              this.pushErrorMap(
                errorMap,
                `typeCredits.${typeCredit}.availableCreditsProps.drawee`,
                DC_FORM_VALIDATION_ERROR.REQUIRED
              );
            }
            if (
              availableCreditsProps?.hasOwnProperty('draweeAddress') &&
              !availableCreditsProps.draweeAddress
            ) {
              this.pushErrorMap(
                errorMap,
                `typeCredits.${typeCredit}.availableCreditsProps.draweeAddress`,
                DC_FORM_VALIDATION_ERROR.REQUIRED
              );
            }
          }
        });
      }

      if (content.parties.availableWithBank === undefined) {
        this.pushErrorMap(
          errorMap,
          'parties.availableWithBank',
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      }

      if (
        content.parties.availableWithBank &&
        content.parties.availableWithBank !== AnyBankOption.value &&
        !content.partyAddresses.availableWithBank
      ) {
        this.pushErrorMap(
          errorMap,
          'partyAddresses.availableWithBank',
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      }

      if (!content.shipment) {
        this.pushErrorMap(
          errorMap,
          'shipment',
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      } else if (
        content.shipment === 'LATEST_DATE_OF_SHIPMENT' &&
        !content.lastShipmentDate
      ) {
        this.pushErrorMap(
          errorMap,
          'lastShipmentDate',
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      } else if (
        content.shipment === 'SHIPMENT_PERIOD' &&
        !content.shipmentPeriod
      ) {
        this.pushErrorMap(
          errorMap,
          'shipmentPeriod',
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      }

      if (content.amount) {
        const amountValues = content.amount.split(' ');
        const amountValue = Number(amountValues[0]);
        if (amountValue <= 0) {
          this.pushErrorMap(
            errorMap,
            'amount',
            DC_FORM_VALIDATION_ERROR.REQUIRED
          );
        }
      }

      if (['WITH', 'MAY_ADD'].includes(content.confirmation)) {
        if (!content.parties.confirmingBank) {
          this.pushErrorMap(
            errorMap,
            'parties.confirmingBank',
            DC_FORM_VALIDATION_ERROR.REQUIRED
          );
        }
      }

      if (
        content.applicableRules === 'OTHER' &&
        !content.otherApplicableRules
      ) {
        this.pushErrorMap(
          errorMap,
          'otherApplicableRules',
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      }
    }

    return errorMap;
  };

  promiseWrapper = promise => async () => {
    this.setState({ loading: true });
    loadingService.show();

    try {
      await promise();
      this.setState({
        loading: false
      });
      loadingService.hide();
      lcService.clearAmendment();
      this.goBackToLcList();
    } catch (err) {
      Logger.error(err);
      this.setState({
        loading: false
      });
      this.setError({
        error: true,
        errorMessage: err.message || JSON.stringify(err, null, 2)
      });
      loadingService.hide();
    }
  };

  getDraftComment = () => {
    const comment = this.state.comment;
    if (comment && comment.length > 0) {
      return { comment };
    }
    return null;
  };

  validateLCRef = LCRef => {
    if (!LCRef || LCRef.trim().length === 0) {
      this.setError({
        error: true
      });
      return false;
    } else {
      this.setError({
        error: false
      });
      return true;
    }
  };

  validateLcCreation = isLooseValidation => {
    const validationErrors = this.validateForm(
      this.props.formInput.content,
      isLooseValidation
    );

    if (validationErrors.size > 0) {
      this.props.onValidationErrors(validationErrors, isLooseValidation);
      return false;
    }
    return validationErrors.size === 0;
  };

  validateLcEditByIssuingBank = () => {
    const isFlexibleWorkflow = get(
      this.props,
      'formInput.isFlexibleWorkflow',
      false
    );
    let formData = get(this.props, 'formInput.content', {});
    let validationErrors = new Map();
    if (isFlexibleWorkflow) {
      validationErrors = this.validateForm(formData, false);
    }

    this.props.onValidationErrors(validationErrors);
    return validationErrors.size === 0;
  };

  validateLcIssuedByIssuingBank = () => {
    let formData = get(this.props, 'formInput.content', {});
    let validationErrors = new Map();
    if (!this.validateLCRef(formData.issuedLCRef)) {
      this.pushErrorMap(
        validationErrors,
        'issuedLCRef',
        DC_FORM_VALIDATION_ERROR.REQUIRED
      );
    }

    this.props.onValidationErrors(validationErrors);
    return validationErrors.size === 0;
  };

  validateLcRejectedByIssuingBank = () => {
    const isFlexibleWorkflow = get(
      this.props,
      'formInput.isFlexibleWorkflow',
      false
    );
    const formData = get(this.props, 'formInput.content', {});

    const validationErrors = this.validateForm(formData, isFlexibleWorkflow);
    if (validationErrors.size > 0) {
      this.props.onValidationErrors(validationErrors);
    }
    return validationErrors.size === 0;
  };

  validateLcAdvisedByExportingBank = lcRefKey => () => {
    const formData = this.props.formInput ? this.props.formInput.content : {};

    const validationErrors = new Map();
    if (!this.validateLCRef(formData[lcRefKey])) {
      this.pushErrorMap(
        validationErrors,
        lcRefKey,
        DC_FORM_VALIDATION_ERROR.REQUIRED
      );
    }
    if (validationErrors.size > 0) {
      this.props.onValidationErrors(validationErrors);
    }
    return validationErrors.size === 0;
  };

  validateLcUpdate = isLooseValidation => {
    const validationErrors = this.validateForm(
      this.props.formInput.content,
      isLooseValidation
    );

    if (validationErrors.size > 0) {
      this.props.onValidationErrors(validationErrors, isLooseValidation);
      this.setState({ loading: false });
    }
    return validationErrors.size === 0;
  };

  createLc =
    (isBypassBeneficiary = false) =>
    async () => {
      let fileUploadingResponse;
      if (this.props.formInput.attachments.length) {
        fileUploadingResponse = await uploadFiles(
          'lcSubmit',
          this.props.formInput.attachments
        );
      }

      const payload = {
        args: {
          props: {
            ...LcPipe.fromForm(this.props.formInput.content),
            attachments: get(fileUploadingResponse, 'files', [])
          },
          waiver: this.props.formInput.isFlexibleWorkflow
        },
        draftComment: this.getDraftComment()
      };

      if (isBypassBeneficiary) {
        await handleAsyncWorkflow(
          await httpService.createLcAppToIssuer(payload)
        );
      } else {
        await handleAsyncWorkflow(
          await httpService.createLcAppToBeneficiary(payload)
        );
      }
    };

  endorseLc = beneficiaryResponse => async () => {
    const payload = {
      args: {
        comment: this.state.comment,
        props: LcPipe.fromForm(this.props.formInputBefore),
        beneficiaryResponse,
        waiver: get(this.props, 'formInput.isFlexibleWorkflow', false)
      },
      draftComment: this.getDraftComment()
    };
    await handleAsyncWorkflow(
      await httpService.updateLcApp(this.props.refNo, payload)
    );
  };

  approveLc = async () => {
    const payload = {
      args: {
        comment: this.state.comment,
        props: LcPipe.fromForm(this.props.formInput.content),
        requester: userService.currentRole.toUpperCase(),
        waiver: get(this.props, 'originalData.waiver')
      },
      draftComment: this.getDraftComment()
    };
    await handleAsyncWorkflow(
      await httpService.updateLcAppToIssuer(this.props.refNo, payload)
    );
  };

  updateLc =
    (isBypassBeneficiary = false) =>
    async () => {
      let fileUploadingResponse;
      if (this.props.formInput.attachments.length) {
        fileUploadingResponse = await uploadFiles(
          'lcSubmit',
          this.props.formInput.attachments
        );
      }

      let originalData = this.props.originalData || {};
      const payload = {
        args: {
          comment: this.state.comment,
          props: {
            advisedLCRef: originalData.props.advisedLCRef,
            issuedLCRef: originalData.props.issuedLCRef,
            applicableRules: originalData.props.applicableRules,
            formOfDc: originalData.props.formOfDc,
            ...LcPipe.fromForm(this.props.formInput.content),
            attachments: get(fileUploadingResponse, 'files', [])
          },
          waiver: get(this.props, 'formInput.isFlexibleWorkflow', false),
          requester: userService.currentRole.toUpperCase()
        },
        draftComment: this.getDraftComment()
      };

      // bene return to applicant
      if (!isBypassBeneficiary) {
        payload.args.beneficiaryResponse = 'EDIT';
      }

      if (isBypassBeneficiary) {
        await handleAsyncWorkflow(
          await httpService.updateLcAppToIssuer(this.props.refNo, payload)
        );
      } else {
        await handleAsyncWorkflow(
          await httpService.updateLcApp(this.props.refNo, payload)
        );
      }
    };

  discardApplication = () => {
    try {
      discardService.confirm(confirmation => {
        if (confirmation) {
          const payload = {
            args: {
              comment: this.state.comment
            },
            draftComment: this.getDraftComment()
          };
          this.promiseWrapper(
            async () =>
              await handleAsyncWorkflow(
                await httpService.discardLcApp(this.props.refNo, payload)
              )
          )();
        }
      });
    } catch (err) {
      Logger.error(err);
      this.setState({ loading: false });
      this.setError(err);
    }
  };

  resetLc = () => {
    const { t } = this.props;
    if (window.confirm(t('components.LcForm.text.areYouSureToReset'))) {
      window.location.reload();
    }
  };

  issuerIssueLc = async () => {
    const isFlexibleWorkflow = get(
      this.props,
      'formInput.isFlexibleWorkflow',
      false
    );
    let formData = get(this.props, 'formInput.content', {});
    let clause = Object.assign(
      {},
      get(this.props, 'formInput.content.issuerClause', {
        content: null,
        attachments: []
      })
    );

    if (get(clause, 'attachments.length')) {
      let filesResponse = await uploadFiles('Clause', clause.attachments);
      clause.attachments = filesResponse.files;
    }

    const lcReference = formData.issuedLCRef?.trim();
    const instructionsToPayingBank = formData.instructionsToPayingBank || '';
    const draftComment = this.getDraftComment();

    let waiverProps;
    if (isFlexibleWorkflow) {
      waiverProps = LcPipe.fromForm(formData);
      if (this.props.formInput.attachments.length) {
        const fileUploadingResponse = await uploadFiles(
          'lcSubmit',
          this.props.formInput.attachments
        );
        waiverProps.attachments = fileUploadingResponse.files;
      }
    }

    const payload = {
      args: {
        lcReference,
        instructionsToPayingBank,
        clause,
        waiverProps,
        timezoneId: new Date().toString().match(/([-+][0-9]+)\s/)[1]
      },
      draftComment
    };

    await handleAsyncWorkflow(
      await httpService.issuerApproveLcApp(this.props.refNo, payload)
    );
  };

  issuerRejectLc = async () => {
    const isFlexibleWorkflow = get(
      this.props,
      'formInput.isFlexibleWorkflow',
      false
    );
    const formData = get(this.props, 'formInput.content', {});

    let waiverProps;
    if (isFlexibleWorkflow) {
      waiverProps = LcPipe.fromForm(formData);
      waiverProps.issuedLCRef = null;
      waiverProps.issuerClause = null;
      waiverProps.instructionsToPayingBank = null;

      if (this.props.formInput.attachments.length) {
        let fileUploadingResponse = await uploadFiles(
          'lcSubmit',
          this.props.formInput.attachments
        );
        waiverProps.attachments = fileUploadingResponse.files;
      }
    }

    const payload = {
      args: { waiverProps },
      draftComment: this.getDraftComment()
    };
    await handleAsyncWorkflow(
      await httpService.issuerRejectLcApp(this.props.refNo, payload)
    );
  };

  confirmationPartyConfirm = confirmation => async () => {
    let formData = this.props.formInput ? this.props.formInput.content : {};
    const payload = {
      args: {
        lcReference: formData.confirmedLCRef?.trim()
      },
      draftComment: this.getDraftComment()
    };

    if (confirmation) {
      await handleAsyncWorkflow(
        await httpService.confirmationPartyWithConfirmation(
          this.props.refNo,
          payload
        )
      );
    } else {
      await handleAsyncWorkflow(
        await httpService.confirmationPartyWithoutConfirmation(
          this.props.refNo,
          payload
        )
      );
    }
  };

  confirmationPartyRejectConfirmation = async () => {
    const payload = {
      args: {},
      draftComment: this.getDraftComment()
    };
    await handleAsyncWorkflow(
      await httpService.confirmationPartyRejectLcApp(this.props.refNo, payload)
    );
  };

  availableWithBankApproveLc = async () => {
    let formData = this.props.formInput ? this.props.formInput.content : {};

    const payload = {
      args: { lcReference: formData.availableWithLCRef?.trim() },
      draftComment: this.getDraftComment()
    };

    await handleAsyncWorkflow(
      await httpService.availableWithBankApproveLcApp(this.props.refNo, payload)
    );
  };

  availableWithBankRejectLc = async () => {
    const payload = {
      args: {},
      draftComment: this.getDraftComment()
    };
    await handleAsyncWorkflow(
      await httpService.availableWithBankRejectLcApp(this.props.refNo, payload)
    );
  };

  adviserAdviseLc = adviseOption => async () => {
    const formData = get(this.props, 'formInput.content', {});

    const payload = {
      args: {
        lcReference: formData.advisedLCRef?.trim(),
        ...adviseOption
      },
      draftComment: this.getDraftComment()
    };
    await handleAsyncWorkflow(
      await httpService.adviserApproveLcApp(this.props.refNo, payload)
    );
  };

  adviserRejectLc = async () => {
    const payload = {
      args: {},
      draftComment: this.getDraftComment()
    };
    handleAsyncWorkflow(
      await httpService.adviserRejectLcApp(this.props.refNo, payload)
    );
  };

  goBackToLcList = () => {
    this.props.history.push('/ui/request/lclist');
  };

  render() {
    let buttons = [];
    let userRole = userService.currentRole;
    let status = Object.assign(
      { status: 'UNKNOWN' },
      this.props.originalData
    ).status;
    const { t } = this.props;
    const isFlexibleWorkflow = get(
      this.props,
      'formInput.isFlexibleWorkflow',
      false
    );

    switch (this.props.form) {
      case 'applicantApply': {
        buttons = [
          {
            text: t('common.button.reset'),
            primary: false,
            disabled: this.state.loading,
            callback: this.resetLc
          },
          {
            text: t('common.button.sendToBeneficiary'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.createLc(false)),
              {
                isShowValidationErrorsInPreview: true,
                validator: this.validateLcCreation,
                // flexibleWorkflowHint: 'common.Hint.text.sendingIncompleteFormToBeneficiary',
                isLooseValidation: true
              }
            )
          },
          {
            text: t('common.button.submitToIssuingBank'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.createLc(true)),
              {
                isShowValidationErrorsInPreview: true,
                validator: this.validateLcCreation,
                flexibleWorkflowHint:
                  'common.Hint.text.sendingIncompleteFormToIssuingBank',
                showDisclaimer: true
              }
            )
          }
        ];
        break;
      }

      case 'issuingBankIssue_flexibleWorkflowView': {
        buttons = [
          {
            text: t('common.button.return'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.issuerRejectLc),
              {
                validator: this.validateLcRejectedByIssuingBank
              }
            )
          },
          {
            text: t('common.button.edit'),
            primary: true,
            disabled: this.state.loading,
            callback: this.toggleFormEditing.bind(
              this,
              'issuingBankIssue',
              false
            )
          }
        ];
        break;
      }

      case 'issuingBankIssue': {
        buttons = [
          {
            text: t('common.button.return'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.issuerRejectLc),
              {
                validator: this.validateLcRejectedByIssuingBank
              }
            )
          },
          {
            text: t('common.button.issue'),
            primary: true,
            disabled: this.state.loading,
            callback: () => {
              if (this.validateLcEditByIssuingBank()) {
                this.toggleFormEditing('issuingBankEdit', false);
              }
            }
          }
        ];
        if (isFlexibleWorkflow) {
          buttons = [
            {
              text: t('common.button.cancel'),
              primary: false,
              disabled: this.state.loading,
              callback: this.toggleFormEditing.bind(
                this,
                'issuingBankIssue_flexibleWorkflowView',
                true
              )
            },
            ...buttons
          ];
        }
        break;
      }

      case 'issuingBankEdit': {
        buttons = [
          {
            text: t('common.button.cancel'),
            disabled: this.state.loading,
            callback: this.toggleFormEditing.bind(
              this,
              'issuingBankIssue',
              true
            )
          },
          {
            text: t('common.button.preview'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.issuerIssueLc),
              {
                validator: this.validateLcIssuedByIssuingBank
              }
            )
          }
        ];
        break;
      }

      case 'confirmingBankConfirm': {
        buttons = [
          {
            text: t('common.button.reject'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.confirmationPartyRejectConfirmation)
            )
          },
          {
            text: t('common.button.adviseWithoutConfirmation'),
            primary: true,
            disabled: this.state.loading,
            callback: this.toggleFormEditing.bind(
              this,
              'confirmingBankEditWithoutConfirmation',
              false
            )
          }
        ];
        if (
          this.props.confirmation &&
          ['WITH', 'MAY_ADD'].includes(this.props.confirmation)
        ) {
          buttons.push({
            text: t('common.button.adviseWithConfirmation'),
            primary: true,
            disabled: this.state.loading,
            callback: this.toggleFormEditing.bind(
              this,
              'confirmingBankEditWithConfirmation',
              false
            )
          });
        }
        break;
      }

      case 'confirmingBankEditWithConfirmation':
      case 'confirmingBankEditWithoutConfirmation': {
        const withConfirmation =
          this.props.form === 'confirmingBankEditWithConfirmation';
        buttons = [
          {
            text: t('common.button.cancel'),
            disabled: this.state.loading,
            callback: this.cancelEdit.bind(this, 'confirmingBankConfirm')
          },
          {
            text: t('common.button.preview'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(
                this.confirmationPartyConfirm(withConfirmation)
              ),
              {
                validator:
                  this.validateLcAdvisedByExportingBank('confirmedLCRef')
              }
            )
          }
        ];
        break;
      }

      case 'availableWithBankAdvise': {
        buttons = [
          {
            text: t('common.button.reject'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.availableWithBankRejectLc)
            )
          },
          {
            text: t('common.button.advise'),
            primary: true,
            disabled: this.state.loading,
            callback: this.toggleFormEditing.bind(
              this,
              'availableWithBankEdit',
              false
            )
          }
        ];
        break;
      }

      case 'availableWithBankEdit': {
        buttons = [
          {
            text: t('common.button.cancel'),
            disabled: this.state.loading,
            callback: this.cancelEdit.bind(this, 'availableWithBankAdvise')
          },
          {
            text: t('common.button.preview'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.availableWithBankApproveLc),
              {
                validator:
                  this.validateLcAdvisedByExportingBank('availableWithLCRef')
              }
            )
          }
        ];
        break;
      }

      case 'advisingBankAdvise': {
        buttons = [
          {
            text: t('common.button.reject'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.adviserRejectLc)
            )
          },
          {
            text: t('common.button.advise'),
            primary: true,
            disabled: this.state.loading,
            callback: this.toggleFormEditing.bind(
              this,
              'advisingBankEdit',
              false
            )
          }
        ];
        break;
      }

      case 'advisingBankEdit': {
        buttons = [
          {
            text: t('common.button.cancel'),
            disabled: this.state.loading,
            callback: this.cancelEdit.bind(this, 'advisingBankAdvise')
          },
          {
            text: t('common.button.preview'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.adviserAdviseLc({})),
              {
                validator: this.validateLcAdvisedByExportingBank('advisedLCRef')
              }
            )
          }
        ];
        break;
      }

      case 'advisingBankConfirmAndAdvise': {
        buttons = [
          {
            text: t('common.button.reject'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.adviserRejectLc)
            )
          }
        ];
        buttons.unshift({
          text: t('common.button.adviseWithoutConfirmation'),
          primary: true,
          disabled: this.state.loading,
          callback: this.doubleConfirm(
            this.promiseWrapper(
              this.adviserAdviseLc({ withConfirmation: false })
            ),
            {
              validator: this.validateLcAdvisedByExportingBank('advisedLCRef')
            }
          )
        });
        if (
          this.props.confirmation &&
          ['WITH', 'MAY_ADD'].includes(this.props.confirmation)
        ) {
          buttons.unshift({
            text: t('common.button.adviseWithConfirmation'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(
                this.adviserAdviseLc({ withConfirmation: true })
              ),
              {
                validator: this.validateLcAdvisedByExportingBank('advisedLCRef')
              }
            )
          });
        }
        break;
      }

      case 'applicantApprove':
      case 'applicantReview': {
        if (
          userRole === 'applicant' &&
          [
            'REJECTED_AND_PENDING_APPLICANT_UPDATE',
            'REJECTED',
            ENDORSED_BY_BENEFICIARY
          ].includes(status)
        ) {
          buttons = [
            {
              text: t('common.button.discard'),
              primary: false,
              disabled: this.state.loading,
              callback: this.doubleConfirm(this.discardApplication)
            }
          ];
          if (status !== 'REJECTED_AND_PENDING_APPLICANT_UPDATE') {
            // add "Submit to Issuing bank" button when returned/endorsed by Beneficiary
            buttons.push({
              text: t('common.button.submitToIssuingBank'),
              primary: true,
              disabled: this.state.loading,
              callback: this.doubleConfirm(
                this.promiseWrapper(this.updateLc(true)),
                {
                  isShowValidationErrorsInPreview: true,
                  validator: this.validateLcUpdate,
                  flexibleWorkflowHint:
                    'common.Hint.text.sendingIncompleteFormToIssuingBank',
                  showDisclaimer: true
                }
              )
            });
          }
          buttons.push({
            text: t('common.button.edit'),
            primary: true,
            disabled: this.state.loading,
            callback: this.toggleFormEditing.bind(this, 'applicantEdit', false)
          });
        }
        break;
      }

      case 'beneficiaryApprove': {
        if (
          userRole === 'beneficiary' &&
          status === 'PENDING_BENEFICIARY_REVIEW'
        ) {
          buttons = [
            {
              text: t('common.button.return'),
              primary: true,
              disabled: this.state.loading,
              callback: this.doubleConfirm(
                this.promiseWrapper(this.endorseLc('REJECT'))
              ) // did same thing as "Endorse" DC
            },
            {
              text: t('common.button.edit'),
              primary: true,
              disabled: this.state.loading,
              callback: this.toggleFormEditing.bind(
                this,
                'beneficiaryEdit',
                false
              )
            },
            {
              text: t('common.button.endorse'),
              primary: true,
              disabled: this.state.loading,
              callback: this.doubleConfirm(
                this.promiseWrapper(this.endorseLc('ENDORSE')),
                {
                  flexibleWorkflowHint:
                    'common.Hint.text.sendingIncompleteFormToApplicant'
                }
              )
            }
          ];
        }
        break;
      }

      case 'applicantEdit': {
        buttons = [
          {
            text: t('common.button.cancel'),
            primary: false,
            disabled: this.state.loading,
            callback: this.toggleFormEditing.bind(
              this,
              'applicantApprove',
              true
            )
          },
          {
            text: t('common.button.sendToBeneficiary'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.updateLc(false)),
              {
                isShowValidationErrorsInPreview: true,
                validator: this.validateLcUpdate,
                // flexibleWorkflowHint: 'common.Hint.text.sendingIncompleteFormToBeneficiary',
                isLooseValidation: true
              }
            )
          },
          {
            text: t('common.button.submitToIssuingBank'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.updateLc(true)),
              {
                isShowValidationErrorsInPreview: true,
                validator: this.validateLcUpdate,
                flexibleWorkflowHint:
                  'common.Hint.text.sendingIncompleteFormToIssuingBank',
                showDisclaimer: true
              }
            )
          }
        ];
        break;
      }

      case 'beneficiaryEdit': {
        buttons = [
          {
            text: t('common.button.cancel'),
            primary: false,
            disabled: this.state.loading,
            callback: this.toggleFormEditing.bind(
              this,
              'beneficiaryApprove',
              true
            )
          },
          {
            text: t('common.button.return'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirm(
              this.promiseWrapper(this.updateLc(false)),
              {
                isShowValidationErrorsInPreview: true,
                validator: this.validateLcUpdate,
                // flexibleWorkflowHint: 'common.Hint.text.sendingIncompleteFormToApplicant',
                isLooseValidation: true
              }
            )
          }
        ];
        break;
      }

      default: {
        buttons = [
          {
            text: t('common.button.back'),
            primary: false,
            disabled: this.state.loading,
            callback: this.revokeConfirm
          },
          {
            text: t('common.button.submit'),
            primary: true,
            disabled: this.state.loading,
            callback: this.triggerCallback
          }
        ];
      }
    }

    if (buttons.length === 0) {
      return null;
    }

    const openCommentPanel = () => {
      let value = this.state.comment;
      commentService.show({
        value,
        onChange: event => {
          value = event.target.value;
        },
        onConfirm: () => {
          this.setState({
            comment: value
          });
        }
      });
    };

    const clearComment = () => {
      this.setState(
        {
          comment: ''
        },
        commentService.hide
      );
    };

    return (
      <React.Fragment>
        <div className="has-padding">
          <Accordion header={'common.label.internalComments'}>
            <div className="lc-form-section-body has-padding-horizontal">
              <div className="lc-form-row">
                <div className="vt-col is-12">
                  <label className="lc-form-label">
                    {t('common.text.visibleInternalComments')}
                  </label>
                  {Array.isArray(this.props.draftComments) &&
                    this.props.draftComments.length > 0 &&
                    this.props.draftComments.map((draftComment, index) => {
                      return (
                        <div className="trail-internal-comment" key={index}>
                          <div className="trail-internal-comment-head">
                            <strong>
                              <span>{draftComment.userDisplayedName}</span>
                            </strong>
                            <span className="time">
                              {moment.format(
                                new Date(draftComment.created),
                                'yyyy/MM/dd hh:mm:ss'
                              )}
                            </span>
                          </div>
                          <div className="trail-internal-comment-body">
                            {draftComment.comment}
                          </div>
                        </div>
                      );
                    })}
                  <div className="is-print-lc-form-input is-print-format">
                    {this.state.comment}
                  </div>
                </div>
              </div>
              <div className="lc-form-row">
                <div className="vt-col is-12">
                  {this.state.comment ? (
                    <React.Fragment>
                      <button
                        className="vt-btn is-link"
                        data-testid="editcomment"
                        onClick={openCommentPanel}
                      >
                        {t('common.button.editComment')}
                      </button>
                      <button
                        className="vt-btn is-link"
                        data-testid="removecomment"
                        onClick={clearComment}
                      >
                        {t('common.button.removeComment')}
                      </button>
                    </React.Fragment>
                  ) : (
                    <button
                      className="vt-btn is-link"
                      data-testid="addcomment"
                      onClick={openCommentPanel}
                    >
                      {t('common.button.addComment')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </Accordion>
        </div>
        {this.state.showDisclaimer &&
          this.props.form.indexOf(':preview') > -1 && <Disclaimer />}
        <Row className="no-print dp-action has-border-bottom">
          <div className="dp-action-row dp-buttons">
            {this.renderActionButton(buttons)}
          </div>
        </Row>
      </React.Fragment>
    );
  }
}

export default compose(
  withRouter,
  withTranslation(),
  withBNOCacheAlert,
  autobind
)(ApplyActions);
