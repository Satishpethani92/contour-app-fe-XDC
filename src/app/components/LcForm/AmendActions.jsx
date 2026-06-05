import { compose } from '@reduxjs/toolkit';
import { FormBase } from 'Containers/Common/FormBase';
import { Row } from 'Layouts';
import { get, has, set, isNil } from 'lodash';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { withRouter } from 'react-router-dom';
import { filter } from 'rxjs/operators';
import {
  browserService,
  draftService,
  httpService,
  lcService,
  loadingService,
  uploadFiles,
  userService
} from 'Services';
import { $expose } from 'Tools';

import { AMENDMENT_STATUS } from '../../constant/DCAmendment';
import { DC_APPLICATION_DRAFT_FLOW } from '../../../appv2/constant/DCApplication';
import { DC_FORM_VALIDATION_ERROR } from '../../constant/DcForm';
import { DOCUMENT_TYPE } from '../../constant/DocumentType';
import { DRAFT_ACTION } from '../../constant/Draft';
import { LcPipe } from '../../pipes';
import DraftUtils from '../../../appv2/utils/DraftUtils';
import { dateTimeToDateString } from '../../wrappers/datefns';
import Disclaimer from '../Common/Disclaimer';
import DraftComment from '../Form/nonStandardized/DraftComment';

import { TYPE_CREDIT } from './sections/AvailableBySection/constants';
import { guessAvailableBy } from './utils';

import { handleAsyncWorkflow } from 'src/appv2/services/draft';
import { withBNOCacheAlert } from 'src/appv2/modules/app';
import { checkIfTransportDocumentIncomplete } from 'src/app/utils/common';
import autobind from 'src/app/decorators/autobind';

class AmendActions extends FormBase {
  constructor(props) {
    super(props);
    this.state = {
      viewAmendment: false,
      itemsRequired: [
        'expiryDate',
        'placePresentation',
        'applicableRules',
        'amount',
        'typeCredit',
        'goods',
        'confirmation',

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
      invalidForm: false,
      loading: false,
      amendment: {},
      commentBoxShown: false,
      commentBoxUsage: '',
      comment: null,
      confirmationAction: '',
      usage: null,
      showDisclaimer: false
    };
    this.initForm = this.props.form;
    this.currentLC = lcService.getCurrentLc();
    this.commentTextarea = React.createRef();
    this.role = {
      user: userService.currentRole,
      isMaker: userService.maker,
      isChecker: userService.checker,
      isApprover: userService.approver
    };

    $expose('amendactions', this);
  }

  componentDidMount() {
    this.sub = lcService.amend.pipe(filter(x => !!x)).subscribe(amendment => {
      let combinedAmendment = { ...amendment.cumulated, ...amendment.current };
      this.setState({
        amendment: combinedAmendment
      });
    });
  }

  componentWillUnmount() {
    lcService.clearAmendment();
    this.sub.unsubscribe();
  }

  pushErrorMap = (destMap, fieldName, error) => {
    if (destMap.get(fieldName)) {
      destMap.get(fieldName).add(error);
    } else {
      destMap.set(fieldName, new Set([error]));
    }
  };

  validateForm(content, isLooseValidation = false) {
    const errorMap = new Map();
    const itemsRequired = isLooseValidation
      ? this.state.itemsRequiredWithLooseValidation
      : this.state.itemsRequired;

    itemsRequired.forEach(key => {
      const value = get(content, key);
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

    // Object exists if option is checked. Validate dropdown field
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
          } else {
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
      } else if (!content.lastShipmentDate && !content.shipmentPeriod) {
        this.pushErrorMap(
          errorMap,
          'shipment',
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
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
  }

  // copy from ApplyActions
  validateLCRef = LCRef => {
    if (typeof LCRef === 'string' && LCRef.trim().length > 0) {
      this.setError({
        error: false
      });
      return true;
    } else {
      this.setError({
        error: true
      });
      return false;
    }
  };

  // copy from ApplyActions
  setError = (errorObject, callback) => {
    if (typeof this.props.onError === 'function') {
      this.props.onError(errorObject.errorMessage, callback);
    }
  };

  setAction(action) {
    this.setState({
      confirmationAction: action,
      commentBoxShown: true
    });
  }

  doubleConfirmByPreview =
    (callback = () => {}, { validator, showDisclaimer = false } = {}) =>
    () => {
      this.props.onValidationErrors(new Map(), false);

      if (typeof validator === 'function') {
        if (!validator()) {
          browserService.scrollToTop();
          return;
        }
      }
      this.props.setCallback(callback);
      this.props.changeForm(this.props.form + ':preview');
      this.setState({ showDisclaimer });
      browserService.scrollToTop();
    };

  doubleConfirmByModal =
    (draftAction, callback = () => {}, { validator } = {}) =>
    () => {
      this.props.onValidationErrors(new Map(), false);

      if (typeof validator === 'function') {
        if (!validator()) {
          browserService.scrollToTop();
          return;
        }
      }

      draftService
        .launchConfirmDraftModal(draftAction)
        .then(comment => this.setState({ comment }, callback));
    };

  revokeConfirm() {
    this.props.setCallback(null);
    const form = this.props.form.split(':')[0];
    this.props.changeForm(form);
    this.setState({ showDisclaimer: false });
    browserService.scrollToTop();
  }

  getAmendmentDraftUpdatePayload = () => {
    const amendment = this.getPreviousDraftContent();
    amendment.props = this.massageAmendmentProps(amendment.props);
    amendment.waiver = this.props.isFlexibleWorkflow;

    return amendment;
  };

  massageAmendmentProps = originalProps => {
    const props = this.$$massageAmendmentDate(originalProps);
    const changeInForm = this.getAmendment();
    const massagedProps = {
      ...props,
      ...LcPipe.fromForm(this.currentLC),
      ...changeInForm.props
    };
    if (changeInForm.props.documentsRequired) {
      massagedProps.documentsRequired = this.getDocumentRequiredPayload(
        changeInForm.props.documentsRequired
      );
    }
    if (changeInForm.props.otherDocumentsRequired) {
      massagedProps.otherDocumentsRequired =
        changeInForm.props.otherDocumentsRequired;
    }
    massagedProps.typeCredits = massagedProps.typeCredit
      ? undefined
      : massagedProps.typeCredits;

    return massagedProps;
  };

  validateAmendmentUpsert = () => {
    const validationErrors = this.validateForm(this.props.content, false);

    if (validationErrors.size > 0) {
      this.props.onValidationErrors(validationErrors);
    }
    return validationErrors.size === 0;
  };

  validateDraftUpdate = () => {
    const amendment = this.getPreviousDraftContent();
    const formState = this.props.form.split(':')[0];

    let validationErrors = new Map();
    if (amendment.props) {
      const amendmentPayload = this.getAmendmentDraftUpdatePayload();

      switch (this.getPreviousDraftActionFlow()) {
        case DC_APPLICATION_DRAFT_FLOW.SEND_APPLICATION_TO_BENEFICIARY:
        case DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION:
          validationErrors = this.validateForm(amendmentPayload.props, true);
          break;
        default:
          validationErrors = this.validateForm(
            amendmentPayload.props,
            this.props.isFlexibleWorkflow
          );
      }
    } else if (formState === 'issuingBankDraftEdit') {
      const lcAmendment = this.getAmendment();
      const { issuedLCRef } = lcAmendment.props;

      switch (this.getPreviousDraftActionFlow()) {
        case DC_APPLICATION_DRAFT_FLOW.ISSUING_BANK_ISSUE:
          if (this.props.isFlexibleWorkflow) {
            amendment.waiverProps = this.massageAmendmentProps(
              amendment.waiverProps
            );
            validationErrors = this.validateForm(amendment.waiverProps, false);
          }
          if (issuedLCRef !== undefined && !this.validateLCRef(issuedLCRef)) {
            this.pushErrorMap(
              validationErrors,
              'issuedLCRef',
              DC_FORM_VALIDATION_ERROR.REQUIRED
            );
          }
          break;
        case DC_APPLICATION_DRAFT_FLOW.BANK_REJECT:
          if (this.props.isFlexibleWorkflow) {
            amendment.waiverProps = this.massageAmendmentProps(
              amendment.waiverProps
            );
            validationErrors = this.validateForm(
              amendment.waiverProps,
              this.props.isFlexibleWorkflow
            );
          }
          break;
      }
    } else if (
      [
        'advisingBankDraftEdit',
        'confirmingBankDraftEdit',
        'availableWithBankDraftEdit'
      ].includes(formState)
    ) {
      const lcAmendment = this.getAmendment();
      const { confirmedLCRef, availableWithLCRef, advisedLCRef } =
        lcAmendment.props;

      switch (this.getPreviousDraftActionFlow()) {
        case DC_APPLICATION_DRAFT_FLOW.CONFIRMING_BANK_ADVISE_WITH_CONFIRMATION:
        case DC_APPLICATION_DRAFT_FLOW.CONFIRMING_BANK_ADVISE_WITHOUT_CONFIRMATION:
          if (
            confirmedLCRef !== undefined &&
            !this.validateLCRef(confirmedLCRef)
          ) {
            this.pushErrorMap(
              validationErrors,
              'confirmedLCRef',
              DC_FORM_VALIDATION_ERROR.REQUIRED
            );
          }
          break;
        case DC_APPLICATION_DRAFT_FLOW.AVAILABLE_WITH_BANK_ADVISE:
          if (
            availableWithLCRef !== undefined &&
            !this.validateLCRef(availableWithLCRef)
          ) {
            this.pushErrorMap(
              validationErrors,
              'availableWithLCRef',
              DC_FORM_VALIDATION_ERROR.REQUIRED
            );
          }
          break;
        case DC_APPLICATION_DRAFT_FLOW.ADVISING_BANK_ADVISE:
          if (advisedLCRef !== undefined && !this.validateLCRef(advisedLCRef)) {
            this.pushErrorMap(
              validationErrors,
              'advisedLCRef',
              DC_FORM_VALIDATION_ERROR.REQUIRED
            );
          }
          break;
      }
    }

    if (validationErrors.size > 0) {
      this.props.onValidationErrors(validationErrors);
    }
    return validationErrors.size === 0;
  };

  reset() {
    const { t } = this.props;
    if (window.confirm(t('components.LcForm.text.areYouSureToReset'))) {
      window.location.reload();
    }
  }

  getPreviousDraftContent() {
    if (this.props.draftId) {
      let draftObject = draftService.drafts.get(this.props.draftId);
      return draftObject.action.args;
    }
    return {};
  }

  getPreviousDraftActionFlow() {
    if (this.props.draftId) {
      let draftObject = draftService.drafts.get(this.props.draftId);
      return draftObject.action.flow;
    }
    return null;
  }

  getAmendment() {
    let amendment = {
      requestedBy: this.role.user.toUpperCase(),
      locRef: this.props.refNo,
      props: {}
    };

    Object.keys(this.state.amendment).forEach(key => {
      if (get(this.state.amendment, key) !== undefined) {
        set(amendment.props, key, get(this.state.amendment, key));
      }
    });

    if (this.state.amendment.documentsRequired) {
      amendment.props.documentsRequired = this.getDocumentRequiredPayload(
        this.state.amendment.documentsRequired
      );
    }
    if (this.state.amendment.amount) {
      amendment.props.amount =
        parseInt(this.state.amendment.amount.split(' ')[0]) > 0
          ? this.state.amendment.amount
          : null;
    }
    amendment.props.attachments = get(
      this.state.amendment,
      'attachments.length'
    )
      ? this.state.amendment.attachments
      : this.props.files;

    return amendment;
  }

  getDocumentRequiredPayload(documentsRequired) {
    if (Array.isArray(documentsRequired)) {
      const docListWithoutTransportDoc = documentsRequired.filter(
        documentObject =>
          !!documentObject.documentType &&
          documentObject.documentType !== DOCUMENT_TYPE.TRANSPORT_DOCUMENT
      );

      const transportDoc = documentsRequired.find(
        documentObject =>
          documentObject.documentType === DOCUMENT_TYPE.TRANSPORT_DOCUMENT
      );

      if (transportDoc) {
        return [
          ...docListWithoutTransportDoc,
          {
            documentType: transportDoc.transportDocumentType,
            subtype: transportDoc.subtype,
            description: transportDoc.description
          }
        ];
      } else {
        return docListWithoutTransportDoc;
      }
    }
  }

  uploadFiles(files) {
    if (!files.length) return Promise.resolve([]);
    return uploadFiles('attachments', files).then(data => {
      return data.files;
    });
  }

  promiseWrapper = promise => async () => {
    this.setState({ loading: true });
    loadingService.show();

    try {
      await promise();
      this.setState({
        loading: false
      });
      lcService.clearAmendment();
      loadingService.hide();
      this.props.history.push('/ui/request/lclist');
    } catch (err) {
      this.setState({
        loading: false
      });
      loadingService.hide();
      this.props.onError(err.message);
    }
  };

  upsertAmendment = (identifier, proposeTo, endpointMap) => async () => {
    let amendment = this.getAmendment();
    let amendedProps = LcPipe.fromForm(this.props.content);

    const files = await this.uploadFiles(amendment.props.attachments);
    const payload = {
      args: {
        props: {
          ...amendedProps,
          attachments: files
        }
      },
      draftComment: DraftUtils.getDraftCommentPayload(this.state.comment)
    };

    const workflowResult = await endpointMap[proposeTo](identifier, payload);
    await handleAsyncWorkflow(workflowResult);
  };

  proposeAmendment(proposeTo) {
    return this.upsertAmendment(this.props.appLinearId, proposeTo, {
      applicant: httpService.proposeAmendmentToApplicant.bind(httpService),
      beneficiary: httpService.proposeAmendmentToBeneficiary.bind(httpService),
      issuingBank: httpService.proposeAmendmentToIssuer.bind(httpService)
    });
  }

  isFieldModified(path) {
    return (
      get(this.props.content, path) !== get(this.props.originalLcProps, path)
    );
  }

  redirect(path) {
    this.props.history.push(path);
  }

  setComment(event) {
    this.setState({
      comment: event.target.value
    });
  }

  requestConfirmation = async () => {
    const draftComment = DraftUtils.getDraftCommentPayload(this.state.comment);
    const args = {};
    const payload = { args, draftComment };
    await handleAsyncWorkflow(
      await httpService.requestLcConfirmation(this.props.appLinearId, payload)
    );
  };

  approveConfirmationRequest = async () => {
    const draftComment = DraftUtils.getDraftCommentPayload(this.state.comment);
    const args = {};
    const payload = { args, draftComment };
    await handleAsyncWorkflow(
      await httpService.approveLcConfirmation(this.props.appLinearId, payload)
    );
  };

  rejectConfirmationRequest = async () => {
    const draftComment = DraftUtils.getDraftCommentPayload(this.state.comment);
    const args = {};
    const payload = { args, draftComment };
    await handleAsyncWorkflow(
      await httpService.rejectLcConfirmation(this.props.appLinearId, payload)
    );
  };

  updateDraft = async () => {
    let amendment = this.getPreviousDraftContent();
    let draftComment = DraftUtils.getDraftCommentPayload(this.state.comment);
    const formState = this.props.form.split(':')[0];

    if (amendment.props) {
      const amendmentPayload = this.getAmendmentDraftUpdatePayload();
      const attachments = this.props.files;

      amendmentPayload.props.attachments = await this.uploadFiles(attachments);
      return await draftService.updateDraft(this.props.draftId, {
        args: amendmentPayload,
        draftComment
      });
    } else if (formState === 'issuingBankDraftEdit') {
      const lcAmendment = this.getAmendment();
      const { issuedLCRef, instructionsToPayingBank, issuerClause } =
        lcAmendment.props;

      const input = {};
      switch (this.getPreviousDraftActionFlow()) {
        case DC_APPLICATION_DRAFT_FLOW.ISSUING_BANK_ISSUE:
          if (this.props.isFlexibleWorkflow) {
            amendment.waiverProps = this.massageAmendmentProps(
              amendment.waiverProps
            );
          }

          input.timezoneId = new Date().toString().match(/([-+][0-9]+)\s/)[1];
          if (issuedLCRef !== undefined) {
            input.lcReference = issuedLCRef?.trim();
          }
          if (issuerClause && issuerClause.content !== undefined) {
            input.clause = {
              content: issuerClause.content,
              attachments: []
            };
          }
          if (
            instructionsToPayingBank !== null &&
            instructionsToPayingBank !== undefined
          ) {
            input.instructionsToPayingBank = instructionsToPayingBank;
          }

          break;
        case DC_APPLICATION_DRAFT_FLOW.BANK_REJECT:
          if (this.props.isFlexibleWorkflow) {
            amendment.waiverProps = this.massageAmendmentProps(
              amendment.waiverProps
            );
            amendment.waiverProps.issuedLCRef = null;
            amendment.waiverProps.issuerClause = null;
            amendment.waiverProps.instructionsToPayingBank = null;
          }
          break;
      }

      const payload = {
        ...amendment,
        ...input
      };

      const attachments = payload?.waiverProps?.attachments || [];
      if (attachments.length) {
        payload.waiverProps.attachments = await this.uploadFiles(attachments);
      }

      if (has(payload, 'clause.attachments')) {
        payload.clause.attachments = await this.uploadFiles(
          payload.clause.attachments
        );
      }

      return draftService.updateDraft(this.props.draftId, {
        args: payload,
        draftComment
      });
    } else if (
      [
        'advisingBankDraftEdit',
        'confirmingBankDraftEdit',
        'availableWithBankDraftEdit'
      ].includes(formState)
    ) {
      const lcAmendment = this.getAmendment();
      const {
        confirmedLCRef = this.props.content.confirmedLCRef,
        availableWithLCRef = this.props.content.availableWithLCRef,
        advisedLCRef = this.props.content.advisedLCRef
      } = lcAmendment.props;

      const input = {};
      switch (this.getPreviousDraftActionFlow()) {
        case DC_APPLICATION_DRAFT_FLOW.CONFIRMING_BANK_ADVISE_WITH_CONFIRMATION:
        case DC_APPLICATION_DRAFT_FLOW.CONFIRMING_BANK_ADVISE_WITHOUT_CONFIRMATION:
          input.lcReference = confirmedLCRef?.trim();
          break;
        case DC_APPLICATION_DRAFT_FLOW.AVAILABLE_WITH_BANK_ADVISE:
          input.lcReference = availableWithLCRef?.trim();
          break;
        case DC_APPLICATION_DRAFT_FLOW.ADVISING_BANK_ADVISE:
          input.lcReference = advisedLCRef?.trim();
          break;
      }

      const payload = {
        ...amendment,
        ...input
      };

      return draftService.updateDraft(this.props.draftId, {
        args: payload,
        draftComment
      });
    } else {
      let lcAmendment = this.getAmendment();
      amendment = {
        ...amendment,
        ...lcAmendment.props
      };

      return draftService.updateDraft(this.props.draftId, {
        args: amendment,
        draftComment
      });
    }
  };

  rejectDraft = async () => {
    let draftComment = DraftUtils.getDraftCommentPayload(this.state.comment);
    return await draftService.responseDraft(this.props.draftId, {
      reject: true,
      draftComment
    });
  };

  approveDraft = async () => {
    let draftComment = DraftUtils.getDraftCommentPayload(this.state.comment);
    return await draftService.responseDraft(this.props.draftId, {
      draftComment
    });
  };

  deleteDraft = async () => {
    return draftService.deleteDraft(this.props.draftId);
  };

  openCommentBox(usage) {
    this.setState({
      commentBoxUsage: usage || this.state.commentBoxUsage,
      commentBoxShown: true
    });
  }

  closeCommentBox() {
    this.setState({
      commentBoxUsage: '',
      commentBoxShown: false
    });
  }

  render() {
    let buttons;
    let lcAppId = this.props.match.params.id;
    const { t } = this.props;

    switch (this.props.form) {
      case 'startCreateAmend': {
        buttons = [
          {
            text: t('common.button.amend'),
            primary: true,
            callback: this.redirect,
            args: [`/ui/requests/lc-amend/${lcAppId}/propose`]
          }
        ];
        break;
      }

      case 'beneficiaryDemand': {
        buttons = [
          {
            text: t('common.button.present'),
            primary: true,
            callback: this.redirect,
            args: [`/ui/requests/lc/${lcAppId}/dps/true`]
          }
        ];
        break;
      }

      case 'beneficiaryAmendAndDemand': {
        buttons = [
          {
            text: t('common.button.amend'),
            primary: true,
            callback: this.redirect,
            args: [`/ui/requests/lc-amend/${lcAppId}/propose`]
          },
          {
            text: t('common.button.present'),
            primary: true,
            callback: this.redirect,
            args: [`/ui/requests/lc/${lcAppId}/dps/true`]
          }
        ];
        break;
      }

      case 'beneficiaryRequestConfirmAndDemand': {
        buttons = [
          {
            text: t('common.button.requestConfirmation'),
            primary: true,
            callback: this.doubleConfirmByPreview(
              this.promiseWrapper(this.requestConfirmation)
            )
          },
          {
            text: t('common.button.present'),
            primary: true,
            callback: this.redirect,
            args: [`/ui/requests/lc/${lcAppId}/dps/true`]
          }
        ];
        break;
      }

      case 'beneficiaryRequestConfirmAmendAndDemand': {
        buttons = [
          {
            text: t('common.button.requestConfirmation'),
            primary: true,
            callback: this.doubleConfirmByPreview(
              this.promiseWrapper(this.requestConfirmation)
            )
          },
          {
            text: t('common.button.amend'),
            primary: true,
            callback: this.redirect,
            args: [`/ui/requests/lc-amend/${lcAppId}/propose`]
          },
          {
            text: t('common.button.present'),
            primary: true,
            callback: this.redirect,
            args: [`/ui/requests/lc/${lcAppId}/dps/true`]
          }
        ];
        break;
      }

      case 'beneficiaryRequestedConfirmation': {
        buttons = [];
        break;
      }

      case AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName: {
        buttons = [
          {
            text: t('common.button.reset'),
            primary: false,
            callback: this.reset
          },
          {
            text: t('common.button.sendToBeneficiary'),
            primary: true,
            callback: this.doubleConfirmByPreview(
              this.promiseWrapper(this.proposeAmendment('beneficiary')),
              {
                validator: this.validateAmendmentUpsert
              }
            )
          },
          {
            text: t('common.button.submitToIssuingBank'),
            primary: true,
            callback: this.doubleConfirmByPreview(
              this.promiseWrapper(this.proposeAmendment('issuingBank')),
              {
                validator: this.validateAmendmentUpsert,
                showDisclaimer: true
              }
            )
          }
        ];
        break;
      }

      case AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName: {
        buttons = [
          {
            text: t('common.button.reset'),
            primary: false,
            callback: this.reset
          },
          {
            text: t('components.LcForm.AmendActions.button.sendToApplicant'),
            primary: true,
            callback: this.doubleConfirmByPreview(
              this.promiseWrapper(this.proposeAmendment('applicant')),
              {
                validator: this.validateAmendmentUpsert
              }
            )
          }
        ];
        break;
      }

      case AMENDMENT_STATUS.RESPOND_REQUESTED_CONFIRMATION.formName: {
        buttons = [
          {
            text: t('common.button.rejectConfirmation'),
            primary: true,
            callback: this.doubleConfirmByPreview(
              this.promiseWrapper(this.rejectConfirmationRequest)
            )
          },
          {
            text: t('common.button.addConfirmation'),
            primary: true,
            callback: this.doubleConfirmByPreview(
              this.promiseWrapper(this.approveConfirmationRequest)
            )
          }
        ];
        break;
      }

      case 'draftVerify':
      case 'draftApprove': {
        let buttonText = t('common.button.approve');
        let draftAction = DRAFT_ACTION.APPROVE;

        if (this.props.form === 'draftVerify') {
          buttonText = t('common.button.verify');
          draftAction = DRAFT_ACTION.VERIFY;
        }

        buttons = [
          {
            text: t('common.button.decline'),
            primary: true,
            callback: this.doubleConfirmByModal(
              DRAFT_ACTION.REJECT,
              this.promiseWrapper(this.rejectDraft)
            )
          },
          {
            text: buttonText,
            primary: true,
            callback: this.doubleConfirmByModal(
              draftAction,
              this.promiseWrapper(this.approveDraft)
            )
          }
        ];

        break;
      }

      case 'beneficiaryDraftEdit':
      case 'confirmingBankDraftEdit':
      case 'availableWithBankDraftEdit':
      case 'advisingBankDraftEdit':
      case 'draftEdit': {
        buttons = [
          {
            text: t('common.button.discard'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirmByModal(
              DRAFT_ACTION.DELETE,
              this.promiseWrapper(this.deleteDraft)
            )
          },
          {
            text: t('common.button.update'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirmByPreview(
              this.promiseWrapper(this.updateDraft),
              {
                validator: this.validateDraftUpdate,
                showDisclaimer: [
                  DC_APPLICATION_DRAFT_FLOW.SUBMIT_APPLICATION_TO_ISSUING_BANK,
                  DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION_TO_ISSUING_BANK
                ].includes(this.props.draftActionFlow)
              }
            )
          }
        ];
        break;
      }

      case 'issuingBankDraftEdit': {
        if (
          this.props.draftActionFlow === DC_APPLICATION_DRAFT_FLOW.LOC_CANCEL
        ) {
          buttons = []; // button is in LCCancellationAction
          break;
        }

        buttons = [
          {
            text: t('common.button.discard'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirmByModal(
              DRAFT_ACTION.DELETE,
              this.promiseWrapper(this.deleteDraft)
            )
          },
          {
            text: t('common.button.update'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirmByPreview(
              this.promiseWrapper(this.updateDraft),
              {
                validator: this.validateDraftUpdate
              }
            )
          }
        ];
        break;
      }
      default: {
        // preview case
        buttons = [
          {
            text: t('common.button.back'),
            primary: false,
            callback: this.revokeConfirm
          },
          {
            text: t('common.button.submit'),
            primary: true,
            callback: () => {
              browserService.scrollToTop();
              this.props.callback();
            }
          }
        ];
      }
    }

    if (buttons.length === 0) {
      return null;
    }

    const changeComment = comment => {
      this.setState({
        comment
      });
    };

    return (
      <React.Fragment>
        {!['draftVerify', 'draftApprove'].includes(this.props.form) && (
          <div className="has-padding no-print">
            <DraftComment
              commentList={this.props.draftComments}
              newComment={this.state.comment}
              onCommentChange={changeComment}
            />
          </div>
        )}
        {this.state.showDisclaimer &&
          this.props.form.indexOf(':preview') > -1 && <Disclaimer />}
        <Row className="no-print dp-action has-border-bottom">
          <div className="dp-action-row dp-buttons" data-form={this.props.form}>
            {this.renderActionButton(
              buttons.map(button => {
                let args = button.args || [];
                return {
                  condition: true,
                  text: button.text,
                  primary: button.primary,
                  disabled: this.state.loading,
                  callback: button.callback.bind(this, ...args)
                };
              })
            )}
          </div>
        </Row>
      </React.Fragment>
    );
  }

  $$massageAmendmentDate(amendmentProps) {
    let props = {};
    for (let key in amendmentProps) {
      let value = amendmentProps[key];
      if (value instanceof Date) {
        props[key] = dateTimeToDateString(value);
      } else {
        props[key] = value;
      }
    }

    return props;
  }
}

export default compose(
  withRouter,
  withTranslation(),
  withBNOCacheAlert,
  autobind
)(AmendActions);
