import { compose } from '@reduxjs/toolkit';
import compareVersions from 'compare-versions';
import { Row } from 'Layouts';
import { assign, every, get, setWith, some, isEmpty } from 'lodash';
import { BOLPipe, invoicePipe } from 'Pipes';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import {
  browserService,
  draftService,
  httpService,
  Logger,
  uploadFiles
} from 'Services';
import { handleAsyncWorkflow } from 'src/appv2/services/draft';
import { $expose, nextDocument } from 'Tools';
import { DPCommonActions } from './DPCommonActions';
import { cordaVersionMapSelector } from 'src/appv2/modules/identity';
import FeatureVersion from 'src/appv2/featureVersion';
import { loadingService } from 'Voltron/services/loading.service';

import Disclaimer from '../../components/Common/Disclaimer';
import { DP_DRAFT_FLOW } from '../../constant/DP';
import { ESS_DOCS_DRAFT_FLOW } from '../../constant/EssDocs';
import withDCAccessCheck from '../../hocs/withDCAccessCheck';
import { userService } from '../../services';
import { dpwip } from '../../services/forms/dpwip.service';
import { essDocsService } from '../../services/forms/essDocs.service';
import LocAmendUtils from '../../utils/dcAmendment/LocAmendUtils';

import DemandPresentationBase from './components/DemandPresentationBase';
import EssDocsUtils from './components/EssDocs/EssDocsUtils';
import { DOCUMENT_TRANSFER_TYPES_KEYS } from 'src/app/enum';
import { withBNOCacheAlert } from 'src/appv2/modules/app';
import { isVersionCompatible, Feature } from 'src/appv2/utils/version';
import autobind from 'src/app/decorators/autobind';

class BeneficiaryViewDP extends DemandPresentationBase {
  constructor(props) {
    super(props);
    this.state = {
      ...this.getBasicState(),
      isEssDocsShownOrigin: true,
      isEssDocsShown: true,
      isRevertEndorsementEssDocsFlow: false,
      isEssDocsFormDisabled: false,
      hasDPDraft: false,
      showDisclaimer: false,
      contractVersion: null
    };

    this.currentDocument = React.createRef();
    $expose('beneficiaryDP', this);
  }

  async componentDidMount() {
    const DPs = await super.componentDidMount();
    if (!DPs || !DPs.length) {
      this.createEmptyDP();
    }
    dpwip.bind(this);
    const hasDPDraft = await dpwip.hasDraft();
    if (hasDPDraft) {
      this.setState({ hasDPDraft });
      this.createEmptyDP();
    }
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      get(this.state.draft, 'flowName') !== get(prevState.draft, 'flowName') ||
      this.state.form !== prevState.form
    ) {
      const draftFlow = get(this.state.draft, 'flowName');
      this.setState({
        isRevertEndorsementEssDocsFlow:
          draftFlow === ESS_DOCS_DRAFT_FLOW.REVERT_ENDORSEMENT ||
          this.state.form === 'essDocs_revertEndorsement_actionView'
      });
    }
  }

  errorHandler(error) {
    let valid = { ...this.state.valid };
    let message = ' attachment(s) fail to upload, please try again';
    valid[error.type] = false;

    switch (error.type) {
      case 'invoice':
        message = 'Invoice' + message;
        break;

      case 'otherTransportDoc':
        message = 'Other transport document' + message;
        break;

      case 'certificateOfOrigin':
        message = 'Certificate of origin' + message;
        break;

      case 'packingList':
        message = 'Packing List' + message;
        break;

      case 'otherDoc':
        message = 'Other document' + message;
        break;

      default:
        message = error.message;
        break;
    }

    this.setState({
      errors: [{ message }],
      loading: false,
      valid
    });
    browserService.scrollToTop();
    Logger.error(error);
  }

  createEmptyDP = () => {
    const { dps = {} } = this.state;
    const hasIncompleteDP = Object.keys(dps).some(
      dpLinearId => !dps[dpLinearId].dpStatus
    );
    if (hasIncompleteDP) {
      this.changeToCurrentDP();
      return;
    }
    const lc = get(this.state, 'latestLc.lc', {});
    const doc = get(this.state, 'latestLc.__doc__', {});
    const newState = this.initDpState(doc);
    let digitalDocumentSet = new Set(
      lc.documentsRequired.map(x => x.documentType)
    );
    newState.files = lc.attachments;

    if (digitalDocumentSet.has('INVOICE')) {
      newState.originalInvoice = {
        applicant: get(lc, 'parties.applicant'),
        beneficiary: get(lc, 'parties.beneficiary'),
        props: [
          {
            ...invoicePipe.initForm({ currency: lc?.amount?.split(/\s+/)[1] }),
            goods: lc.goods
          }
        ]
      };
      newState.invoice = newState.originalInvoice;
    }

    if (digitalDocumentSet.has('TRANSPORT_DOCUMENT_BOLERO')) {
      newState.originalBolero = {
        portLoading: lc.portLoading,
        portDischarge: lc.portDischarge,
        lastShipmentDate: lc.lastShipmentDate,
        bblHolder: lc.bblHolder
      };
    }

    if (digitalDocumentSet.has('TRANSPORT_DOCUMENT_OTHER')) {
      newState.originalOtherTransportDoc = {
        portLoading: lc.portLoading,
        portDischarge: lc.portDischarge,
        lastShipmentDate: lc.lastShipmentDate
      };
    }

    if (this.state.documentsSource === 'ESSDOCS') {
      newState.essDocs = null;
    }

    newState.dpLinearId = Date.now();
    dps[newState.dpLinearId] = newState;

    this.setState(
      {
        ...newState,
        amountDrawn: null,
        dps
      },
      this.changeToCurrentDP
    );
  };

  changeToCurrentDP() {
    const { dpLinearId } = this.state;
    this.changeContainer('DP', dpLinearId);
  }

  updateTotalAttachmentsSize(attachments) {
    attachments?.forEach(attachment => {
      this.totalAttachmentsSize += attachment._file?.size;
    });
  }

  prepareDPPayload(essDocsDraftId) {
    const { t } = this.props;
    let promiseList = [];
    let attachmentHash = {};
    let content = {
      appLinId: this.state.lcAppLinId,
      locRef: this.state.lcRefNo,
      noticeOfCompleteness: this.state.noticeOfCompleteness,
      timezoneId: new Date().toString().match(/([-+][0-9]+)\s/)[1]
    };
    let uploadRequests = [];
    let attachmentsSizeLimit = 7000000; //bytes
    this.totalAttachmentsSize = 0;
    const isAmountDrawnSupported = isVersionCompatible(
      Feature.InvoiceV2,
      this.state.contractVersion
    );
    if (isAmountDrawnSupported && this.state.amountDrawn) {
      content['amountDrawn'] = this.state.amountDrawn;
    }
    // If user select essDocs
    if (this.state.documentsSource === 'ESSDOCS') {
      if (this.state.exportDCInstructions) {
        content.exportDCInstructions = this.state.exportDCInstructions;
      }
      content = assign(content, {
        invoice: null,
        billOfLading: null,
        packingList: null,
        certOfOrigin: null,
        otherDocs: undefined,
        documentsSource: this.state.documentsSource,
        presentationDate: Date.now(),
        presentTo: this.state.presentTo,
        presentThrough: this.state.presentThrough,
        nominatedBankAddress: this.state.nominatedBankAddress,
        presentThroughAddress: this.state.presentedThroughAddress
      });
      if (this.getEssDocData()) {
        content.externalDocs = [
          get(this.getEssDocData(), 'formData.detail.eSetId.parcelId')
        ];
        content.referenceDraftId = essDocsDraftId;
      } else {
        content.externalDocs = this.state.externalDocs;
      }
      return Promise.resolve(content);
    }

    if (get(this.state.invoice, 'props.length')) {
      this.state.invoice.props.forEach((singleInvoice, index) => {
        if (get(singleInvoice, 'attachments.length')) {
          const invoiceNo = singleInvoice.invoiceNo || index;
          const attachments = singleInvoice.attachments;
          this.updateTotalAttachmentsSize(attachments);
          uploadRequests.push({ key: `invoice__${invoiceNo}`, attachments });
        }
      });
    }

    [
      'otherTransportDoc',
      'certificateOfOrigin',
      'packingList',
      'otherDocs'
    ].forEach(path => {
      if (path === 'otherDocs' && this.state.otherDocs) {
        Object.keys(this.state.otherDocs).forEach(key => {
          if (
            this.state.otherDocs[key] !== undefined &&
            this.state.otherDocs[key]
          ) {
            setWith(
              attachmentHash,
              ['otherDocs', key],
              null,
              object => object || {}
            );
          }

          let attachments = get(this.state.otherDocs[key], 'attachments');
          this.updateTotalAttachmentsSize(attachments);
          uploadRequests.push({ key: `otherDocs__${key}`, attachments });
        });
      } else {
        // here null means required but not available
        if (this.state[path] !== undefined && !this.state[path]) {
          attachmentHash[path] = null;
        }
        let attachments = get(this.state[path], 'attachments');
        this.updateTotalAttachmentsSize(attachments);
        uploadRequests.push({ key: path, attachments });
      }
    });

    if (this.totalAttachmentsSize > attachmentsSizeLimit) {
      return Promise.reject({
        message: t(
          'components.LcForm.UploadFiles.presentation.sizeLimitExceeded'
        )
      });
    }

    uploadRequests.forEach(request => {
      promiseList.push(uploadFiles(request.key, request.attachments));
    });

    return Promise.all(promiseList)
      .then(fileUploadResponses => {
        fileUploadResponses.forEach(response => {
          if (response.type && response.files) {
            const [type, ...names] = response.type.split('__');
            const name = names.join('__');

            let fileResponses = response.files;
            switch (type) {
              case 'invoice': {
                attachmentHash[response.type] = fileResponses;
                break;
              }
              case 'otherTransportDoc':
                attachmentHash[type] = fileResponses;
                break;
              case 'otherDocs':
                setWith(
                  attachmentHash,
                  [type, name],
                  {
                    attachments: fileResponses,
                    documentMailingType:
                      this.state[type]?.[name]?.documentMailingType ??
                      undefined,
                    ...(get(this.state[type], `${name}.documentMailingType`) ===
                      DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR && {
                      transferMode: get(this.state[type][name], 'transferMode'),
                      transferReference: get(
                        this.state[type][name],
                        'transferReference'
                      )
                    })
                  },
                  object => object || {}
                );
                break;
              case 'packingList':
              case 'certificateOfOrigin':
                attachmentHash[type] = {
                  attachments: fileResponses,
                  documentMailingType: get(
                    this.state[type],
                    'documentMailingType'
                  ),
                  ...(get(this.state[type], 'documentMailingType') ===
                    DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR && {
                    transferMode: get(this.state[type], 'transferMode'),
                    transferReference: get(
                      this.state[type],
                      'transferReference'
                    )
                  })
                };
                break;
              default:
                attachmentHash[type] = {
                  attachments: fileResponses,
                  documentMailingType: get(
                    this.state[type],
                    `${name}.documentMailingType`
                  ),
                  ...(get(this.state[type], `${name}.documentMailingType`) ===
                    DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR && {
                    transferMode: get(this.state[type][name], 'transferMode'),
                    transferReference: get(
                      this.state[type][name],
                      'transferReference'
                    )
                  })
                };
            }
          }
        });

        if (this.state.exportDCInstructions) {
          content.exportDCInstructions = this.state.exportDCInstructions;
        }

        if (this.state.documentMap.has('INVOICE')) {
          let props = invoicePipe.fromForm2(this.state.invoice.props);
          props.forEach((prop, index) => {
            let invoiceNo = prop.invoiceNo || index;
            let invoiceAmount = prop.amount?.split(/\s+/)[0];
            // remove invoice key if no amount entered by user
            isEmpty(invoiceAmount) && delete prop['amount'];

            if (
              !this.state.contractVersion ||
              compareVersions.compare(
                this.state.contractVersion,
                FeatureVersion.INVOICE_ATTACHMENT_NAME,
                '<'
              )
            ) {
              prop.attachmentHash = (
                attachmentHash[`invoice__${invoiceNo}`] || []
              ).map(it => it.id);
            } else {
              prop.attachmentHash = [];
              prop.attachments = attachmentHash[`invoice__${invoiceNo}`] || [];
            }
          });
          content.invoice = { props };
        }

        if (this.state.bolero || this.state.otherTransportDoc) {
          content.billOfLading = BOLPipe.initForm();

          if (this.state.bolero) {
            content.billOfLading = BOLPipe.fromForm(this.state.bolero);
            if (
              this.state.bolero.version &&
              this.state.bolero.version.length > 0
            ) {
              content.billOfLading.boleroDocument.version =
                this.state.bolero.version;
            }
            content.billOfLading.props = null;
          } else if (this.state.otherTransportDoc) {
            content.billOfLading = {
              ...BOLPipe.fromForm({
                ...this.state.otherTransportDoc,
                attachments: attachmentHash['otherTransportDoc']
              }),
              owner: this.state.lc.parties.beneficiary
            };
            content.billOfLading.boleroProps = null;
            content.billOfLading.boleroDocument = null;
          }
        }

        content.otherDocs = attachmentHash.otherDocs;
        content.packingList = attachmentHash.packingList;
        content.certOfOrigin = attachmentHash.certificateOfOrigin;
        content.presentTo = this.state.presentTo;
        content.presentThrough = this.state.presentThrough;
        content.documentsSource = this.state.documentsSource;
        content.otherTransportDoc = this.state.otherTransportDoc;

        return Promise.resolve({
          ...content,
          ...this.$getCommentPayload()
        });
      })
      .catch(e => {
        Logger.error(e);
        return Promise.reject(e);
      });
  }

  onSubmitDPClicked = async () => {
    this.setState({ loading: true });
    loadingService.show();

    let content;
    try {
      content = await this.prepareDPPayload();
    } catch (e) {
      this.setState({
        loading: false,
        errors: [e]
      });
      browserService.scrollToTop();
      return;
    } finally {
      loadingService.hide();
    }

    if (!content.presentTo) {
      this.setState({
        loading: false,
        errors: [
          {
            message: 'Missing Present To'
          }
        ]
      });
      browserService.scrollToTop();
      return;
    }

    if (
      this.state.documentsSource === 'ESSDOCS' &&
      EssDocsUtils.isHolder(this.state.essDocs?.formData)
    ) {
      const errors = [];
      if (!content.amountDrawn) {
        errors.push({ message: 'Missing drawing amount' });
      }

      const essDocsData = this.getEssDocData();
      const { isValid, errorNotifications } = EssDocsUtils.validate(
        essDocsData.formData,
        essDocsData.formStatus
      );
      if (!isValid) {
        errors.push(...errorNotifications);
      }

      if (errors.length > 0) {
        this.setState({
          loading: false,
          errors
        });
        browserService.scrollToTop();
        return;
      }

      const currentDraftAction = (
        essDocsData.eSetActions?.draftActions ?? []
      ).find(it => it.flowName === essDocsData.draft?.flowName);
      const canCreate =
        !essDocsData.draft ||
        !!currentDraftAction?.approveActions?.includes('CREATE');

      if (
        userService.isMaker() &&
        userService.isChecker() &&
        userService.isApprover() &&
        canCreate
      ) {
        // only forward essDocs flow requires 2FA before preview for makercheckerapprover
        if (!(await essDocsService.createConfirm2FAWindow())) {
          this.setState({ loading: false });
          return;
        }

        this.setState({ isEssDocsFormDisabled: true });
        try {
          content.referenceDraftId = await this.requestForwardEssDocs();
          this.setState({ canCancelPreview: false });
        } catch (e) {
          this.setState({ errors: [e], loading: false });
          browserService.scrollToTop();
          return;
        }
      }
    }

    this.preparePreview(content);
  };

  preparePreview = async content => {
    try {
      this.setState({
        errors: [],
        content: content,
        loading: false,
        showDisclaimer: true
      });

      if (
        this.state.documentsSource === 'ESSDOCS' &&
        EssDocsUtils.isHolder(this.state.essDocs?.formData)
      ) {
        const essDocsData = this.getEssDocData();
        const currentDraftAction = (
          essDocsData.eSetActions?.draftActions ?? []
        ).find(it => it.flowName === essDocsData.draft?.flowName);
        const canCreate =
          !essDocsData.draft ||
          !!currentDraftAction?.approveActions?.includes('CREATE');

        this.preview(async () => {
          try {
            if (
              userService.isMaker() &&
              userService.isChecker() &&
              userService.isApprover()
            ) {
              // essDocs forward request was made before preview, require approval after preview for makercheckerapprover
              await essDocsService.approveForwardEssDocs(this.getEssDocData());
            } else if (canCreate) {
              if (!(await essDocsService.createConfirm2FAWindow())) {
                return;
              }

              this.setState({ isEssDocsFormDisabled: true });
              content.referenceDraftId = await this.requestForwardEssDocs();
            }
            this.submitDP(content);
          } catch (e) {
            this.setState({ errors: [e] });
            browserService.scrollToTop();
          }
        });
      } else {
        this.preview(this.submitDP.bind(this, content));
      }
    } catch (error) {
      this.errorHandler(error);
      return void 0;
    }
  };

  submitDP = async content => {
    let workflowResult;
    let payload = {
      args: {
        ...content,
        ...this.$getCommentPayload()
      },
      ...this.$getDraftCommentPayload()
    };

    if (!this.state.form) {
      workflowResult = await httpService.submitDP(payload);
    } else {
      delete payload.args.locRef;
      delete payload.args.appLinId;
      payload.args.noticeOfDiscrepanciesByNominatedBank = null;
      workflowResult = await httpService.resubmitDP(
        this.state.dpRefNo,
        payload
      );
    }

    await this.promiseWrapper(handleAsyncWorkflow(workflowResult));
  };

  revertEndorsement = async () => {
    try {
      await essDocsService.requestRevertEndorsementEssDocs(
        this.getEssDocData()
      );
      this.props.history.push('/ui/request/lclist');
    } catch (e) {
      this.setState({ errors: [e] });
      browserService.scrollToTop();
    }
  };

  updateDraft = async () => {
    if (this.state.draft) {
      let args = null;
      let essDocsDraftId;

      if (
        this.state.documentsSource === 'ESSDOCS' &&
        EssDocsUtils.isHolder(this.state.essDocs?.formData)
      ) {
        try {
          if (
            this.state.draft.flowName === ESS_DOCS_DRAFT_FLOW.REVERT_ENDORSEMENT
          ) {
            await essDocsService.requestRevertEndorsementEssDocs(
              this.getEssDocData()
            );
            this.props.history.push('/ui/request/lclist');
            // not a DP action in contour, return to avoid updating the draft.
            return;
          } else {
            switch (this.state.draft.action?.flow) {
              case DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT:
              case DP_DRAFT_FLOW.BENEFICIARY_SUBMIT:
                if (
                  userService.isMaker() &&
                  userService.isChecker() &&
                  userService.isApprover()
                ) {
                  // essDocs forward request was made before preview, require approval after preview for makercheckerapprover
                  await essDocsService.approveForwardEssDocs(
                    this.getEssDocData()
                  );
                } else {
                  if (!(await essDocsService.createConfirm2FAWindow())) {
                    return;
                  }

                  this.setState({ isEssDocsFormDisabled: true });
                  essDocsDraftId = await this.requestForwardEssDocs();
                }
                break;
            }
          }
        } catch (e) {
          this.setState({ errors: [e] });
          browserService.scrollToTop();
          return;
        }
      }

      try {
        this.setState({ loading: true });

        switch (this.state.draft.action.flow) {
          case DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT:
            args = await this.prepareDPPayload(essDocsDraftId);
            args.noticeOfDiscrepanciesByNominatedBank = null;
            delete args.locRef;
            delete args.appLinId;
            break;

          case DP_DRAFT_FLOW.BENEFICIARY_SUBMIT:
            args = await this.prepareDPPayload(essDocsDraftId);
            args.noticeOfDiscrepanciesByNominatedBank = null;
            break;
        }

        this.setState({
          errors: [],
          content: args,
          loading: false
        });
        this.submitUpdateDraft(args);
      } catch (e) {
        this.setState({ errors: [e], loading: false });
        browserService.scrollToTop();
      }
    }
  };

  submitUpdateDraft = async args => {
    await this.promiseWrapper(
      draftService.updateDraft(this.state.draftId, {
        args,
        ...this.$getDraftCommentPayload()
      })
    );
  };

  changePresentThrough = presentThrough => {
    this.setState({ presentThrough });
  };

  changeDrawnAmount = amountDrawn => {
    this.setState({ amountDrawn });
    // To handle if the user clears the amountDrawn from overview after submit option populates
    if (isEmpty(amountDrawn) && this.state.valid['DPOverview']) {
      this.setState({
        valid: { ...this.state.valid, DPOverview: false }
      });
    }
  };

  changeDocumentsSource = documentsSource => {
    this.setState(state => ({
      documentsSource,
      // reset valid map except DPOverview because documents required are changed
      valid:
        documentsSource === state.documentsSource
          ? {
              ...state.valid,
              [get(this.currentDocument, 'props.name')]: true
            }
          : {
              [get(this.currentDocument, 'props.name')]: true
            }
    }));
  };

  changeInvoiceInput = (event, shouldGoNextTab) =>
    DPCommonActions.changeInvoiceInput.call(this, event, shouldGoNextTab);

  changeInvoiceIndex = invoiceIndex => {
    this.setState({ invoiceIndex });
  };

  changeOtherDocInput(otherDocSubtype, shouldGoNextTab) {
    this.setState(
      state => {
        let currentErrors = state.errors.filter(
          x => x._type !== get(this.currentDocument, 'props.name')
        );
        if (
          !!otherDocSubtype &&
          !!otherDocSubtype.attachments &&
          otherDocSubtype.attachments.length > 0
        ) {
          otherDocSubtype.attachments.map(x => {
            x.subtype = state.clickedOtherDocsSubtype;
            return x;
          });
        }

        return {
          valid: { ...state.valid, [state.clickedOtherDocsSubtype]: true },
          errors: currentErrors,
          otherDocs: {
            ...state.otherDocs,
            [state.clickedOtherDocsSubtype]: otherDocSubtype
          }
        };
      },
      () => {
        if (shouldGoNextTab) {
          nextDocument();
        }
      }
    );
  }

  discrepancyChange = (event, kind, subtype) => {
    let discrepancies = this.state.discrepancies.filter(
      x => x.type !== kind || x.subtype !== subtype
    );
    discrepancies = discrepancies.concat(event);
    this.setState({ discrepancies });
  };

  changeConfirmation = (noticeOfCompleteness, event) => {
    this.setState({
      noticeOfCompleteness,
      confirmed: event.target.checked
    });
  };

  changeInstructionsToNominatedBank = data => {
    this.setState(
      state => ({
        valid: { ...state.valid, exportDCInstructions: true },
        exportDCInstructions: data
      }),
      nextDocument
    );
  };

  // For WIP only
  wipChangeInput(data, ifValid) {
    this.setState(state => ({
      [data.__name__]: data,
      valid: ifValid ? { ...state.valid, [data.__name__]: true } : state.valid
    }));
  }

  wipChangeInvoiceInput(data, ifValid) {
    this.setState(state => ({
      invoice: data,
      valid: ifValid ? { ...state.valid, invoice: true } : state.valid,
      validInvoiceSet: ifValid
        ? new Set(
            data.props.filter(prop => !!prop.amount).map(prop => prop.amount)
          )
        : state.validInvoiceSet
    }));
  }

  wipChangeOtherDocs(data, ifValid) {
    let valid = {};
    let otherDocs = {};

    if (data && typeof data === 'object') {
      let name = data.__name__;
      valid[name] = true;
      otherDocs[name] = data;

      this.setState(state => ({
        valid: ifValid ? { ...state.valid, ...valid } : state.valid,
        otherDocs: { ...state.otherDocs, ...otherDocs }
      }));
    }
  }

  wipChangeInstructionsToNominatedBank(data, ifValid) {
    this.setState(state => ({
      valid: ifValid
        ? { ...state.valid, exportDCInstructions: true }
        : state.valid,
      exportDCInstructions: data
    }));
  }

  fillDpFromDraft(formData) {
    this.setState({ ...formData });
  }

  isReadyForSubmission() {
    let allFormSaved = this.state.form !== '';

    if (this.state.lc && ['', 'revise'].includes(this.state.form)) {
      if (get(this.state, 'documentsSource', '') === 'ESSDOCS') {
        const requiredDocumentCount = 1; // essDocs
        const totalDocumentsCount = requiredDocumentCount + 2; // instructions to Nominated Bank and DP overview
        allFormSaved =
          Object.keys(this.state.valid).length >= totalDocumentsCount &&
          every(this.state.valid, validItem => !!validItem);
      } else if (
        get(this.state, 'documentsSource', '').includes('CONTOUR') &&
        this.state.lc.documentsRequired
      ) {
        const requiredDocumentsCount =
          this.state.lc?.documentsRequired?.length + 2;
        const otherDocumentsCount = get(
          this.state,
          'lc.otherDocumentsRequired',
          []
        ).length;
        const totalDocumentsCount =
          requiredDocumentsCount + otherDocumentsCount;
        allFormSaved =
          Object.keys(this.state.valid).length >= totalDocumentsCount &&
          every(this.state.valid, validItem => !!validItem);
      }
    }

    return allFormSaved;
  }

  render() {
    const { t } = this.props;
    const isDoubleConfirm = this.state.commentAndConfirm;
    const isPreview = this.state.currentForm === 'dppreview';
    const isCancelled = this.state.form === 'cancelled';
    const canDoEssDocsActions =
      this.state.documentsSource === 'ESSDOCS'
        ? userService.hasEssDocsAccount()
        : true;

    let allDocumentsValidated = this.isReadyForSubmission();
    const oneDpIsDraft = some(this.state.dps || [], item => !!item.isDraft);
    const displayDraftActions =
      ['', 'draftEdit', 'draftVerify', 'draftApprove', 'revise'].includes(
        this.state.form
      ) && this.state.container !== 'LC';
    const displayUCPNotice =
      !this.state.isDraft &&
      ['', 'revise'].includes(this.state.form) &&
      !isDoubleConfirm &&
      !isPreview &&
      this.state.container !== 'LC';
    const displayDCActions =
      this.state.container === 'LC' &&
      this.state.currentForm === 'lc' &&
      !oneDpIsDraft &&
      !isCancelled &&
      userService.isMaker();
    const displayPreview = this.state.container !== 'LC' && isPreview;
    const displaySubmitPresentation =
      ['', 'revise'].includes(this.state.form) &&
      !this.state.isDraft &&
      this.state.container !== 'LC' &&
      !isDoubleConfirm &&
      !isPreview;
    const displayEssDocsRevertEndorsement =
      this.state.container !== 'LC' &&
      this.state.form === 'essDocs_revertEndorsement_actionView' &&
      !this.state.isDraft &&
      !isPreview &&
      canDoEssDocsActions;
    const canAmend =
      userService.isMaker() &&
      !isCancelled &&
      this.state.container === 'LC' &&
      this.state.currentForm === 'lc' &&
      !this.state.locAmendList?.some(LocAmendUtils.isFreshDraftAmendment);

    const somethingToDo = some(
      [
        displayDraftActions,
        displayUCPNotice,
        displayDCActions,
        displayPreview,
        displaySubmitPresentation,
        canAmend,
        displayEssDocsRevertEndorsement
      ],
      condition => !!condition
    );

    const isPendingSend = this.getInterimStatusInfo()?.pending ?? false;

    return this.renderContainer(
      <React.Fragment>
        {somethingToDo && (
          <Row className="no-print dp-action has-border-bottom">
            {displayUCPNotice && allDocumentsValidated && (
              <section className="lc-form-section has-margin-top">
                <div className="lc-form-section-body">
                  <div className="dp-action-row">
                    <div className="is-flex">
                      <input
                        name="noticeOfCompleteness"
                        id="COMPLETE"
                        data-testid="confirmation-notice"
                        className="lc-form-checkbox"
                        type="radio"
                        checked={this.state.noticeOfCompleteness === 'COMPLETE'}
                        onChange={this.changeConfirmation.bind(
                          this,
                          'COMPLETE'
                        )}
                        disabled={this.state.loading}
                      />
                      <div className="is-flex-column">
                        <label htmlFor="COMPLETE">
                          {t('features.DP.text.presentationComplete')}
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="dp-action-row">
                    <div className="is-flex">
                      <input
                        name="noticeOfCompleteness"
                        id="BY_MAIL"
                        data-testid="confirmation-notice"
                        className="lc-form-checkbox"
                        type="radio"
                        checked={this.state.noticeOfCompleteness === 'BY_MAIL'}
                        onChange={this.changeConfirmation.bind(this, 'BY_MAIL')}
                        disabled={this.state.loading}
                      />
                      <div className="is-flex-column">
                        <label htmlFor="BY_MAIL">
                          {t(
                            'features.DP.text.noticeOfCompletionSentWithMailedDocuments'
                          )}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {this.state.showDisclaimer && displayPreview && <Disclaimer />}

            {displayDraftActions &&
              allDocumentsValidated &&
              !isPendingSend &&
              this.renderDPDraftButtons()}

            <div className="dp-action-row dp-buttons">
              {this.renderActionButton([
                {
                  condition: canAmend,
                  text: t('common.button.amend'),
                  primary: true,
                  disabled: this.state.loading,
                  callback: () =>
                    this.props.history.push(
                      `/ui/requests/lc-amend/${this.state.lcAppLinId}/propose`
                    )
                },
                {
                  condition: displayDCActions,
                  text: t('common.button.present'),
                  primary: true,
                  disabled: this.state.loading,
                  callback: this.createEmptyDP
                },
                {
                  condition: allDocumentsValidated && displaySubmitPresentation,
                  text: t('common.button.submitPresentation'),
                  primary: true,
                  disabled:
                    (this.state.loading ||
                      !this.state.confirmed ||
                      this.state.boleroError ||
                      this.state.boleroUnknown) &&
                    !this.state.noticeOfCompleteness,
                  callback: this.onSubmitDPClicked
                },
                {
                  condition: displayEssDocsRevertEndorsement,
                  text: t('common.button.acknowledgeAndRevertEndorsements'),
                  primary: true,
                  disabled: this.state.loading,
                  callback: () => this.preview(this.revertEndorsement)
                },
                {
                  condition: displayPreview && this.state.canCancelPreview,
                  text: t('common.button.back'),
                  primary: false,
                  disabled: this.state.loading,
                  callback: this.cancelPreview.bind(this)
                },
                {
                  condition: displayPreview,
                  text: t('common.button.submit'),
                  primary: true,
                  disabled: this.state.loading,
                  callback: () => {
                    browserService.scrollToTop();
                    this.state.callback();
                  }
                }
              ])}
            </div>
          </Row>
        )}
      </React.Fragment>
    );
  }
}

const mapStateToProps = state => ({
  cordaVersionMap: cordaVersionMapSelector(state)
});

export default compose(
  withDCAccessCheck(),
  withTranslation(),
  withBNOCacheAlert,
  connect(mapStateToProps),
  autobind
)(BeneficiaryViewDP);
