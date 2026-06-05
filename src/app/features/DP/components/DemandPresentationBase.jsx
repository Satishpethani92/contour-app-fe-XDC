import { FormBase } from 'Containers/Common/FormBase';
import { assign, get, has, isNil, pick, merge, find } from 'lodash';
import { BillInstructionPipe, BOLPipe, LcPipe } from 'Pipes';
import React from 'react';
import { compose } from 'redux';
import { DOCUMENT_TYPE } from 'src/app/constant/DocumentType';
import { hasBoleroError } from 'src/appv2/utils/api/vendor/bolero';
import { BoleroErrorMap } from 'src/types';

import {
  BOLService,
  browserService,
  DocumentService,
  dpsService,
  dpwip,
  draftService,
  formHeaderService,
  httpService,
  invoiceService,
  lcService,
  loadingService,
  Logger,
  userService
} from 'Services';
import { nextDocument } from 'Tools';
import { UUID_PATTERN } from 'Voltron/constant/common';
import {
  consolidateInterimStatus,
  mapAsyncStateByUUID
} from 'src/appv2/utils/api/asyncWorkflow';

import { DP_DRAFT_FLOW, DP_STATUS } from '../../../constant/DP';
import { DRAFT_ACTION } from '../../../constant/Draft';
import {
  ESS_DOCS_DRAFT_FLOW,
  ESS_DOCS_FORM_STATUS,
  ESS_DOCS_STATUS,
  ESS_DOCS_TRANSFER_TYPE,
  NON_DP_ESS_DOCS_DRAFT_FLOW_LIST
} from '../../../constant/EssDocs';
import { USER_ROLE, USER_TYPE } from '../../../../appv2/constant/User';
import FeatureToggle from '../../../../appv2/featureToggle';
import { essDocsService } from '../../../services/forms/essDocs.service';
import LocAmendUtils from '../../../utils/dcAmendment/LocAmendUtils';
import DPUtils from '../../../utils/DPUtils';
import DraftUtils from '../../../../appv2/utils/DraftUtils';
import EssDocsUtils from './EssDocs/EssDocsUtils';
import { TRANSFERRED_OUTSIDE_OF_CONTOUR_KEYS } from 'src/app/enum';
import { isEmpty } from 'lodash';

/**
 * @export
 * @class DemandPresentationBase
 * @extends {React.Component}
 */
class DemandPresentationBase extends FormBase {
  constructor(props) {
    super(props);
    this.role = userService.currentRole;
    this.userType = userService.userType;
  }

  async componentDidMount() {
    let hasDPWithBolero = false;

    const lcAppId = this.props.match.params.lcAppId;
    const permittedToDC = this.props.match.params.permittedToDC === 'true';
    let dps = await httpService.getDPsByAppLinId(lcAppId);
    const dpId = window.location.hash.replace('#', '');
    let dpHistory = null;

    if (Array.isArray(dps) && dps.length > 0) {
      for await (let dp of dps) {
        if (get(dp, '_data.documentsSource') === 'CONTOUR_BOLERO') {
          hasDPWithBolero = true;
        }
        await this.getAndHandleDPAndDocuments(dp);
      }
    } else if (dpId && UUID_PATTERN.test(dpId)) {
      dpHistory = await httpService.getDPHistoryByLinearId(dpId);
      await this.getAndHandleDPAndDocuments(dpHistory[dpHistory.length - 1]);
      this.setState({ isWithdrawn: true });
    }
    const availableDPs =
      Array.isArray(dps) && dps.length > 0
        ? dps
        : dpHistory
        ? [dpHistory[dpHistory.length - 1]]
        : [];

    if (permittedToDC) {
      const doc = await lcService.getLCAndDocuments(lcAppId);
      this.initLcInformationByDocs(doc);
    } else if (availableDPs.length > 0) {
      const latestLCSnapshot = availableDPs.reduce((newestLCSnapshot, dp) => {
        const snapshot = get(dp, '_data.loc');
        const snapshotTimestamp = get(snapshot, '_data.facts.lastChangedTime');
        const newestSnapshotTimestamp = get(
          newestLCSnapshot,
          '_data.facts.lastChangedTime'
        );
        if (snapshotTimestamp > newestSnapshotTimestamp) {
          return snapshot;
        }
        return newestLCSnapshot;
      }, get(availableDPs, '[0]._data.loc'));
      const doc = await lcService.wrapLCAndDocuments(latestLCSnapshot);
      this.initLcInformationByDocs(doc);
    }

    if (hasDPWithBolero) {
      let boleroRID;
      try {
        boleroRID = await httpService.getBoleroRID(userService.identity);
      } catch (e) {
        boleroRID = null;
      }
      this.setState({ boleroRID });
    }

    const locAmendMap = await httpService.getAllAmendmentsByAppLinearId(
      lcAppId
    );
    const locAmendList = compose(
      LocAmendUtils.convertLocAmendMapToList,
      LocAmendUtils.massageLocAmendMap()
    )(locAmendMap);

    this.setState({
      locAmendList,
      contentFetched: true
    });
    if (dpId) {
      this.changeContainer('DP', dpId);
    }

    const locApp = await httpService.getLcAppAndOrDraft(
      this.props.match?.params?.lcAppId
    );

    const interimStatus = consolidateInterimStatus(
      null,
      locApp,
      locAmendList,
      availableDPs
    );

    this.setState({
      contractVersion: locApp?._data?.contractVersion,
      interimStatus,
      interimAmendmentStatus: mapAsyncStateByUUID(interimStatus.amendments),
      interimPresentationStatus: mapAsyncStateByUUID(
        interimStatus.presentations
      )
    });

    return dps;
  }

  /**
   * use getState() method in children class to organize their states.
   * these properties are common among all demand-presentation forms.
   */
  getBasicState = () => {
    return {
      loading: false,
      contentFetched: false,
      dpLinearId: null,
      container: 'LC',
      currentForm: 'dcoverview',
      previousFrom: '',
      isReturnFlow: false,
      canCancelPreview: true
    };
  };

  //  essDocs was tagged under document type TRANSPORT_DOCUMENT_ESSDOCS till 6.1.0
  //  7.0.0 onwards - All transport document is tagged under TRANSPORT_DOCUMENT_OTHER

  hasTransportDocument() {
    return (
      this.state.documentMap.has(DOCUMENT_TYPE.TRANSPORT_DOCUMENT_OTHER) ||
      this.state.documentMap.has(DOCUMENT_TYPE.TRANSPORT_DOCUMENT_ESSDOCS)
    );
  }

  getDPPreviewForms = dp => {
    let forms = {};

    const isAllowedToSeeDetails =
      !get(dp, '__doc__.dp') ||
      get(dp, '__doc__.dp.hasDocuments') ||
      get(dp, '__doc__.dp._data.status') === 'Creation';
    const userType = this.userType;
    const documentsSource = get(this.state, 'documentsSource', null);
    const currentUserIdentity = userService.identity;

    forms.exportDCInstructions =
      userType === USER_TYPE.beneficiary && !!this.state.exportDCInstructions;
    forms.remittanceInstrByConfirmingBank =
      currentUserIdentity === this.getParties().confirmingBank &&
      (has(this.state.additionalDocuments, 'remittanceInstrByConfirmingBank') ||
        !!this.state.remittanceInstrByConfirmingBank);
    forms.remittanceInstrByNominatedBank =
      currentUserIdentity ===
        get(this.getDoc(), 'dp._data.intendedRecipientOfBeneficiary') &&
      (has(this.state.additionalDocuments, 'remittanceInstrByNominatedBank') ||
        !!this.state.remittanceInstrByNominatedBank);
    forms.remittanceInstrByPresentingBank =
      currentUserIdentity === get(this.getDoc(), 'dp._data.presentedThrough') &&
      (has(this.state.additionalDocuments, 'remittanceInstrByPresentingBank') ||
        !!this.state.remittanceInstrByPresentingBank);

    if (documentsSource === 'ESSDOCS') {
      forms.essDocs = this.state.isEssDocsShown;
    } else if (
      documentsSource === 'CONTOUR' ||
      documentsSource === 'CONTOUR_BOLERO'
    ) {
      if (!!this.state.invoice && !!this.state.invoice.props) {
        if (this.state.invoice.props.length === 1) {
          forms.invoice = true;
        } else if (this.state.invoice.props.length > 1) {
          forms.invoices = true;
        }
      }
      forms.bolero = isAllowedToSeeDetails
        ? documentsSource === 'CONTOUR_BOLERO'
        : !!this.state.bolero;
      forms.otherTransportDoc = isAllowedToSeeDetails
        ? this.hasTransportDocument()
        : !!this.state.otherTransportDoc;
      forms.certificateOfOrigin = isAllowedToSeeDetails
        ? this.state.documentMap.has('CERTIFICATE_OF_ORIGIN')
        : !!this.state.certificateOfOrigin;
      forms.packingList = isAllowedToSeeDetails
        ? this.state.documentMap.has('PACKING_LIST')
        : !!this.state.packingList;
      forms.otherDocs =
        isAllowedToSeeDetails &&
        !!this.state.lc.otherDocumentsRequired &&
        !!this.state.lc.otherDocumentsRequired.length;
    }

    // forms.billInstructions = ['billInstructions'].includes(this.state.form) || !!this.state.billInstructions;
    forms.adviceOfRefusalByNominatedBank =
      has(this.state.additionalDocuments, 'adviceOfRefusalByNominatedBank') ||
      !!(
        this.state.adviceOfRefusalByNominatedBank &&
        get(this.state, 'adviceOfRefusalByNominatedBank.preset') !== true
      );
    forms.adviceOfRefusalByConfirmingBank =
      has(this.state.additionalDocuments, 'adviceOfRefusalByConfirmingBank') ||
      !!(
        this.state.adviceOfRefusalByConfirmingBank &&
        get(this.state, 'adviceOfRefusalByConfirmingBank.preset') !== true
      );
    forms.adviceOfRefusalByIssuingBank =
      has(this.state.additionalDocuments, 'adviceOfRefusalByIssuingBank') ||
      !!(
        this.state.adviceOfRefusalByIssuingBank &&
        get(this.state, 'adviceOfRefusalByIssuingBank.preset') !== true
      );

    return forms;
  };

  getDoc = () => {
    return get(this.state, '__doc__', {});
  };

  /**
   * Wrap the Promise object, it automatically handled loadings.x
   * @param {Promise<any>} promise The Promise Object
   */

  promiseWrapper = promise => {
    this.setState({ loading: true });
    loadingService.show();

    return promise
      .then(result => {
        this.setState({ loading: false });
        loadingService.hide();
        this.props.history.push('/ui/request/lclist');
      })
      .catch(err => {
        Logger.error(err);
        loadingService.hide();
        let errors = err;

        if (errors.message) {
          errors = errors.message;
        } else if (typeof errors !== 'string') {
          errors = JSON.stringify(errors, null, 2);
        }

        this.setState({
          loading: false,
          errors: [{ message: errors }]
        });
        return Promise.reject(err);
      });
  };

  setError = (errorObject, callback) => {
    if (this.props.onError && typeof this.props.onError === 'function') {
      this.props.onError(errorObject.errorMessage, callback);
    }
  };

  /**
   * Change the state currentForm
   * This is common among all demand-presentation pages
   * The validation of the document to validate is reset when accessing it
   *
   * @param {string} formName The new form's name
   * @param {string} optional subtype for same type documents
   */
  changeForm = (formName, documentName, anchor) => {
    let hash = formName;

    if (formName === 'dppreview') {
      formHeaderService.setTitle('DP Forms', null);
    }

    const stateUpdate = {
      currentForm: formName,
      errors: [],
      previousForm: this.state.currentForm
    };
    if (['dcoverview', 'audit', 'lc'].includes(formName) === false) {
      stateUpdate.clickedOtherDocsSubtype = isNil(documentName)
        ? null
        : documentName;
    }
    this.setState(stateUpdate);

    if (anchor) {
      const targetSection = document.getElementById(anchor);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth' });
      }
      hash = [hash, anchor.replace(/\s/g, '')].join('.');
    }

    window.location.hash = hash;
  };

  changeContainer = (container, dpLinearId) => {
    let currentForm;

    // save current progress
    const dps = this.state.dps || {};
    const newSelectedDp = dps[dpLinearId];
    const previousSelectedDPId = this.state.dpLinearId;
    const isDraftDP = !newSelectedDp?.dpRefNo ? true : false;
    if (!newSelectedDp && container !== 'LC') {
      return void 0;
    }

    dpwip.bind(this);
    if (dpLinearId === previousSelectedDPId) {
      dpwip.loadDraft();
      this.setState({
        container,
        currentForm: 'audit',
        discrepancies: newSelectedDp.discrepancies,
        valid: newSelectedDp.valid
      });
      return void 0;
    }

    if (previousSelectedDPId) {
      const pathsToSave = Object.keys(dps[previousSelectedDPId]);
      dps[previousSelectedDPId] = assign(
        dps[previousSelectedDPId],
        pick(this.state, pathsToSave)
      );
    }

    if (container === 'LC') {
      if (get(this.state.latestLc, '__doc__.lc._data.status') === 'CANCELLED') {
        this.setState({
          form: 'cancelled'
        });
      }
      currentForm = 'dcoverview';
      window.location.hash = 'dcoverview';
    } else {
      currentForm = 'audit';
      isDraftDP && dpwip.loadDraft();
      window.location.hash = currentForm;
    }

    this.setState({
      // reset UI display
      container,
      currentForm,
      errors: [],
      commentAndConfirm: false,
      previousForm: '',
      dps,
      ...newSelectedDp
    });
  };

  changePresentTo = (presentTo, shouldMoveToNextDocument = true) => {
    this.setState({ presentTo }, () => {
      if (shouldMoveToNextDocument) {
        nextDocument();
      }
    });
  };

  onPresentingBankAddressChange = address => {
    this.setState({ presentedThroughAddress: address });
  };

  onNominatedBankAddressChange = address => {
    this.setState({ nominatedBankAddress: address });
  };

  changeComment = event => {
    event.preventDefault();
    this.setState({
      comment: event.target.value
    });
  };

  changeDraftComment = event => {
    event.preventDefault();
    this.setState({
      draftComment: event.target.value
    });
  };

  changeInput = (data, shouldGoNextTab) => {
    let currentErrors = this.state.errors;
    currentErrors = currentErrors.filter(
      x => x._type !== get(this.currentDocument, 'props.name')
    );
    this.setState(
      {
        [this.state.currentForm]: data,
        valid: {
          ...this.state.valid,
          [get(this.currentDocument, 'props.name')]: true
        },
        errors: currentErrors
      },
      () => {
        if (shouldGoNextTab) nextDocument();
      }
    );
  };

  commentAndConfirm = callback => {
    this.setState({
      commentAndConfirm: true,
      callback: callback
    });
  };

  clickCancel = () => {
    const resetDocs = {};
    Object.keys(get(this.state, 'additionalDocuments', {})).forEach(key => {
      resetDocs[key] = null;
    });

    this.setState(
      {
        additionalDocuments: {},
        confirmed: false,
        allowConfirmation: true,
        commentAndConfirm: false,
        currentForm: 'audit',
        container: 'DP',
        isEssDocsShown: this.state.isEssDocsShownOrigin,
        essDocsDisabled: true,
        errors: [],
        isReturnFlow: false,
        callback: null
      },
      () => {
        window.location.hash = 'audit';
      }
    );
    browserService.scrollToTop();
  };

  onError(message) {
    this.setState(state => {
      const docName = get(this.currentDocument, 'props.name');
      const currentErrors = state.errors.filter(x => x._type !== docName);
      currentErrors.push({ message, _type: docName });

      return {
        errors: currentErrors,
        valid: {
          ...state.valid,
          [docName]: false
        }
      };
    });
  }

  initLcInformationByDocs(doc) {
    const draft = get(doc, 'lc.drafts[0]');

    this.setState(state => {
      const latestLc = this.formatLcRelatedInformations(doc);
      latestLc.lc.issueDate = state.lc?.issueDate;
      latestLc.lc.timezoneId = state.lc?.timezoneId;
      latestLc.originalData.issueDate = state.lc?.issueDate;
      latestLc.originalData.props.timezoneId = state.lc?.timezoneId;

      return {
        latestLc
      };
    });
    if (get(doc, 'lc._data.status') === 'CANCELLED') {
      this.setState({
        form: 'cancelled'
      });
    } else if (draft) {
      let draftForm = lcService.getDraftFormName(draft.action.validatedBy);
      this.setState({
        dcForm: draftForm,
        dcDraftId: draft.action.id,
        dcDraft: draft
      });
    }
  }

  initDpState(doc, draftInDP) {
    return {
      __doc__: doc,
      ...this.$generateDocumentMap(doc),
      ...this.formatLcRelatedInformations(doc),
      ...this.formatInvoice(doc, draftInDP),
      ...this.formatOtherTransportDoc(doc, draftInDP),
      ...this.formatBolero(doc),
      ...this.formatCertOfOrigin(doc, draftInDP),
      ...this.formatPackingList(doc, draftInDP),
      ...this.formatOtherDocs(doc, draftInDP),
      ...this.formatDPHistory(doc),
      ...this.formatAdviceOfRefusal(doc),
      ...this.formatDPDiscrepancies(doc),
      ...this.formatBillInstructions(doc),
      ...this.formatExportDCInstructions(doc),
      ...this.formatRemittanceInstructions(doc),
      ...this.formatMaturityDate(doc),
      ...this.formatExternalDocs(doc),
      ...this.formatDocumentsSource(doc),
      ...this.formatEssDocs(doc, draftInDP),
      presentationDate: get(doc, 'dp._data.presentationDate'),
      dpStatus: get(doc, 'dp._data.status'),
      presentTo: get(doc, 'dp._data.presentTo', null),
      presentThrough: get(
        doc,
        'dp._data.presentThrough',
        get(doc, 'dp._data.presentedThrough', null)
      ),
      presentedThroughAddress: get(
        doc,
        'dp._data.presentedThroughAddress',
        null
      ),
      nominatedBankAddress: get(doc, 'dp._data.nominatedBankAddress', null),
      nomBankLCRef: get(doc, 'dp._data.nomBankLCRef', null),
      presentingBankLCRef: get(doc, 'dp._data.presentingBankLCRef', null),
      draft: null,
      isDraft: null,
      draftId: null,
      dpLinearId: Date.now(),
      form: this.getFormViewFromDPAndDraft(doc.dp, null, doc.essDocs),
      dpRefNo: get(doc, 'dp.ref'),
      lcRefNo: doc.lc.ref,
      lcAppLinId: get(doc.lc, '_data.appLinId.id'),
      confirmed: false,
      content: {},
      noticeOfCompleteness: get(doc, 'dp._data.noticeOfCompleteness'),
      amountDrawn: get(doc, 'dp._data.amountDrawn'),
      pageError: null,
      ...this.tmpInternalTracking()
    };
  }

  /**
   * The funtion gets all necessary documents related to the DP.
   *
   * It wrapped "getDPAndDocument(id)" methods, and handled the shared states among
   * ApplicantViewDP, BeneficiaryViewDP, IssuingBankViewDP and ExportBankViewDP
   *
   * It return an object which contains the original doc objects and massaged new State.
   * example:
   *      this.getAndHandleDPAndDocuments(id)
   *          .then({ doc, newState })
   *      // doc      -> Please refer the return from "dp.service.js",
   *      // newState -> Please refer README.md at the same directory of this file (I mean, if there's any)
   * @author Jacky Wang
   */
  getAndHandleDPAndDocuments(dp) {
    let dpIdendity = get(dp, 'ref') || Date.now();
    let dpService = dpsService.getOrCreateService(dpIdendity);

    return dpService
      .getDPAndDocuments(dp)
      .then(async doc => {
        doc.dp.drafts = dp.drafts;
        const essDocsDraft = NON_DP_ESS_DOCS_DRAFT_FLOW_LIST.includes(
          get(doc, 'essDocs.eSetData.eSet.draft.flowName')
        )
          ? get(doc, 'essDocs.eSetData.eSet.draft')
          : null;
        const isDraft = get(dp, 'drafts.length');
        const draft = isDraft && dp.drafts[dp.drafts.length - 1];
        const draftId = isDraft && draft.action.id;

        // build initial state of the dp
        let draftComments = [];
        if (draft) {
          draftComments = get(draft, 'action.draftComments', []);
        }
        const initialState = {
          ...this.initDpState(doc, draft),
          draft: draft || essDocsDraft,
          isDraft: isDraft || !!essDocsDraft,
          draftId,
          dpLinearId: get(doc, 'dp._data.linearId.id', Date.now()),
          form: this.getFormViewFromDPAndDraft(
            doc.dp,
            draft,
            doc.essDocs,
            essDocsDraft
          ),
          discrepancies: get(doc, 'discrepancies', []),
          draftComments: draftComments,
          sequenceNumber: get(doc, 'dp._data.sequenceNumber')
        };

        if (get(draft, 'action.flow') === DP_DRAFT_FLOW.BANK_FORWARD) {
          const remittanceInstructions = get(
            draft,
            'action.args.remittanceInstructions'
          );
          const isNominatedBank = get(
            dp,
            '_data.partiesFromStates.nominatedBanks',
            []
          ).includes(userService.identity);
          const isConfirmingbank =
            userService.currentRole === USER_ROLE.confirmingBank;
          const isPresentingBank =
            get(dp, '_data.presentedThrough') === userService.identity;

          if (remittanceInstructions && userService.userType === 'adviser') {
            let remittanceInstructionsKey = 'remittanceInstrByNominatedBank'; // Default value as nominated bank
            if (isConfirmingbank) {
              remittanceInstructionsKey = 'remittanceInstrByConfirmingBank';
            } else if (isNominatedBank) {
              remittanceInstructionsKey = 'remittanceInstrByNominatedBank';
            } else if (isPresentingBank) {
              remittanceInstructionsKey = 'remittanceInstrByPresentingBank';
            }
            initialState[remittanceInstructionsKey] = remittanceInstructions;
          }
        }

        // store it in an array to be able to access it later on,
        // when switching between dps
        const dps = this.state.dps || {};
        dps[initialState.dpLinearId] = {
          ...initialState,
          amountDrawn: get(doc, 'dp._data.amountDrawn')
        };

        this.setState({
          ...initialState,
          dps
        });

        return Promise.resolve(initialState);
      })
      .catch(error => {
        Logger.error(error);
        this.setState({
          contentFetched: true,
          pageError: error
        });
      });
  }

  generateDCSideMenuItems() {
    // a new lc state is created for each dp creation
    // that means we need to filter them out

    let expiryDate = get(this.state, 'latestLc.originalData.props.expiryDate');
    if (expiryDate) {
      expiryDate = new Date(
        expiryDate[0],
        expiryDate[1] - 1,
        expiryDate[2],
        0,
        0,
        0,
        0
      );
    }
    const { t } = this.props;

    return this.renderSidemenuItem(
      [
        {
          id: 'LC',
          status: [t('common.label.dc')],
          active: this.state.container === 'LC',
          warn: false,
          callback: this.changeContainer.bind(this, 'LC')
        }
      ],
      [
        {
          id: 'dcoverview',
          condition: true,
          text: t('common.label.overview'),
          active: this.state.currentForm === 'dcoverview',
          warn: false,
          callback: this.changeForm.bind(this, 'dcoverview')
        },
        {
          id: 'lc',
          condition: true,
          text: t('common.label.dcForm'),
          active: this.state.currentForm === 'lc',
          warn: false,
          callback: this.changeForm.bind(this, 'lc')
        },
        {
          id: 'dcP2PMessage',
          condition: this.amIinvolvedInDC(),
          text: t('common.label.p2pMessage'),
          active: this.state.currentForm === 'p2pmessage',
          warn: false,
          callback: this.changeForm.bind(this, 'p2pmessage')
        }
      ]
    );
  }

  // will need some love at some point cause there is tons of conditions and one liners (all of them are necessary)
  generateDPSideMenuItems(dp, index) {
    const { t } = this.props;
    const isAllowedToSeeDetails =
      !get(dp, '__doc__.dp') ||
      get(dp, '__doc__.dp.hasDocuments') ||
      get(dp, '__doc__.dp._data.status') === 'Creation';

    const isCertificateOfOriginStateEmpty = isEmpty(
      this.state.certificateOfOrigin
    );
    const isPackingListEmpty = isEmpty(this.state.packingList);

    const isEditable = ['', 'revise'].includes(this.state.form);
    const discrepanciesSet = new Set(
      (this.state.discrepancies || []).map(x => x.subtype || x.type)
    );
    const documentsSource = get(this.state, 'documentsSource', '');

    let SUBDP = [];

    const DP = [
      {
        id: 'DP',
        status: [t('common.label.dpWithIndex', { index })],
        active:
          this.state.container === 'DP' &&
          this.state.dpLinearId === dp.dpLinearId,
        callback: () => {
          this.changeContainer('DP', dp.dpLinearId);
        }
      }
    ];

    const wrapSubItemCallback = cb => {
      if (this.state.canCancelPreview) {
        return cb;
      }
    };

    SUBDP.push(
      {
        id: 'audit',
        condition: true,
        text: [t('common.label.overview')],
        active: this.state.currentForm === 'audit',
        checked: false,
        callback: wrapSubItemCallback(this.changeForm.bind(this, 'audit'))
      },
      {
        id: 'exportDCInstructions',
        condition:
          this.role === USER_ROLE.beneficiary ||
          (this.state.exportDCInstructions &&
            [
              USER_ROLE.nominatedBank,
              USER_ROLE.confirmingBank,
              USER_ROLE.issuingBank
            ].includes(this.role)),
        checked: isEditable ? this.state.valid.exportDCInstructions : true,
        editable: isEditable,
        text: t('common.label.coverLetterByBeneficiary'),
        active:
          this.state.currentForm === 'exportDCInstructions' &&
          this.state.dpLinearId === dp.dpLinearId,
        callback: wrapSubItemCallback(
          this.changeForm.bind(
            this,
            'exportDCInstructions',
            null,
            'exportDCInstructions'
          )
        )
      },
      {
        id: 'remittanceInstrByPresentingBank',
        condition:
          has(
            this.state.additionalDocuments,
            'remittanceInstrByPresentingBank'
          ) || this.state.remittanceInstrByPresentingBank,
        checked:
          get(
            this.state.additionalDocuments,
            'remittanceInstrByPresentingBank'
          ) || !!this.state.remittanceInstrByPresentingBank,
        editable: has(
          this.state.additionalDocuments,
          'remittanceInstrByPresentingBank'
        ),
        text: t('common.label.coverLetterByPresentingBank'),
        active:
          this.state.currentForm === 'remittanceInstrByPresentingBank' &&
          this.state.dpLinearId === dp.dpLinearId,
        callback: wrapSubItemCallback(
          this.changeForm.bind(
            this,
            'remittanceInstrByPresentingBank',
            null,
            'remittanceInstrByPresentingBank'
          )
        )
      },
      {
        id: 'remittanceInstrByNominatedBank',
        condition:
          has(
            this.state.additionalDocuments,
            'remittanceInstrByNominatedBank'
          ) || this.state.remittanceInstrByNominatedBank,
        checked:
          get(
            this.state.additionalDocuments,
            'remittanceInstrByNominatedBank'
          ) || !!this.state.remittanceInstrByNominatedBank,
        editable: has(
          this.state.additionalDocuments,
          'remittanceInstrByNominatedBank'
        ),
        text: t('common.label.coverLetterByNominatedBank'),
        active:
          this.state.currentForm === 'remittanceInstrByNominatedBank' &&
          this.state.dpLinearId === dp.dpLinearId,
        callback: wrapSubItemCallback(
          this.changeForm.bind(
            this,
            'remittanceInstrByNominatedBank',
            null,
            'remittanceInstrByNominatedBank'
          )
        )
      },
      {
        id: 'remittanceInstrByConfirmingBank',
        condition:
          has(
            this.state.additionalDocuments,
            'remittanceInstrByConfirmingBank'
          ) || this.state.remittanceInstrByConfirmingBank,
        checked:
          get(
            this.state.additionalDocuments,
            'remittanceInstrByConfirmingBank'
          ) || !!this.state.remittanceInstrByConfirmingBank,
        editable: has(
          this.state.additionalDocuments,
          'remittanceInstrByConfirmingBank'
        ),
        text: t('common.label.coverLetterByConfirmingBank'),
        active:
          this.state.currentForm === 'remittanceInstrByConfirmingBank' &&
          this.state.dpLinearId === dp.dpLinearId,
        callback: wrapSubItemCallback(
          this.changeForm.bind(
            this,
            'remittanceInstrByConfirmingBank',
            null,
            'remittanceInstrByConfirmingBank'
          )
        )
      }
    );

    if (documentsSource === 'ESSDOCS') {
      const dpRole =
        DPUtils.getCurrentRoleFromDP(
          get(this.state.__doc__, 'dp'),
          userService.identity
        ) || USER_ROLE.beneficiary;
      const canEditEssDocs = EssDocsUtils.isHolder(
        get(this.getEssDocData(), 'formData')
      )
        ? EssDocsUtils.canEditEssDocs(this.state.dpStatus, dpRole) ||
          this.state.isReturnFlow ||
          this.state.isReleaseFlow ||
          this.state.isSurrenderEssDocsFlow
        : dpRole === USER_ROLE.beneficiary;
      const essDocsFormStatus = this.state.isReturnFlow
        ? EssDocsUtils.isHolder(get(this.getEssDocData(), 'formData'))
          ? ESS_DOCS_FORM_STATUS.essDocs_return
          : ESS_DOCS_FORM_STATUS.essDocs_view
        : get(
            this.getEssDocData(),
            'formStatus',
            ESS_DOCS_FORM_STATUS.essDocs_transfer
          );
      const isEssDocsFormCompleted =
        EssDocsUtils.validate(
          get(this.getEssDocData(), 'formData'),
          essDocsFormStatus,
          dpRole
        ).isValid && this.state.valid.essDocs;

      SUBDP.push({
        id: 'essDocs',
        condition: isAllowedToSeeDetails && this.state.isEssDocsShown,
        text: t('common.label.essDOCS'),
        active: this.state.currentForm === 'essDocs',
        editable: canEditEssDocs,
        checked:
          ['', 'revise', 'approve', 'draftEdit'].includes(this.state.form) &&
          canEditEssDocs
            ? isEssDocsFormCompleted
            : true,
        callback: wrapSubItemCallback(this.changeForm.bind(this, 'essDocs'))
      });
    } else if (
      documentsSource === 'CONTOUR' ||
      documentsSource === 'CONTOUR_BOLERO'
    ) {
      if (
        this.state.invoice &&
        this.state.invoice.props &&
        this.state.invoice.props.length > 0
      ) {
        this.state.invoice.props.forEach((invoiceObject, index) => {
          const invoiceNo = invoiceObject.invoiceNo
            ? invoiceObject.invoiceNo
            : t('common.label.newInvoice');
          SUBDP.push({
            id: `invoice_${invoiceNo}`,
            condition: true,
            text: [t('common.label.invoice'), invoiceNo],
            active:
              this.state.currentForm === 'invoice' &&
              this.state.invoiceIndex === index &&
              this.state.dpLinearId === dp.dpLinearId,
            editable: isEditable,
            checked: isEditable ? this.state.valid.invoice : true,
            warn: discrepanciesSet.has('INVOICE'),
            callback: wrapSubItemCallback(() => {
              this.changeForm('invoice', null, `invoice${index}`);
              this.setState({ invoiceIndex: index });
            })
          });
        });
      }

      SUBDP = SUBDP.concat([
        {
          id: 'otherTransportDoc',
          condition: isAllowedToSeeDetails
            ? this.hasTransportDocument()
            : !!this.state.otherTransportDoc,
          text: t('common.label.transportDoc'),
          editable: isEditable,
          active:
            this.state.currentForm === 'otherTransportDoc' &&
            this.state.dpLinearId === dp.dpLinearId,
          checked: isEditable ? this.state.valid.otherTransportDoc : true,
          warn: discrepanciesSet.has('TRANSPORT_DOCUMENT_OTHER'),
          callback: wrapSubItemCallback(
            this.changeForm.bind(
              this,
              'otherTransportDoc',
              null,
              'otherTransportDoc'
            )
          )
        },
        {
          id: 'certificateOfOrigin',
          // isCertificateOfOriginStateEmpty has bool value inversion as the condition should be false when the isCertificateOfOriginStateEmpty is empty
          condition: isAllowedToSeeDetails
            ? this.state.documentMap.has('CERTIFICATE_OF_ORIGIN')
            : !isCertificateOfOriginStateEmpty,
          text: t('common.label.certificateOfOrigin'),
          editable: isEditable,
          active:
            this.state.currentForm === 'certificateOfOrigin' &&
            this.state.dpLinearId === dp.dpLinearId,
          checked: isEditable ? this.state.valid.certificateOfOrigin : true,
          warn: discrepanciesSet.has('CERTIFICATE_OF_ORIGIN'),
          callback: wrapSubItemCallback(
            this.changeForm.bind(
              this,
              'certificateOfOrigin',
              null,
              'certificateOfOrigin'
            )
          )
        },
        {
          id: 'packingList',
          // isPackingListEmpty has bool value inversion as the condition should be false when the isPackingListEmpty is empty
          condition: isAllowedToSeeDetails
            ? this.state.documentMap.has('PACKING_LIST')
            : !isPackingListEmpty,
          text: t('common.label.packingList'),
          editable: isEditable,
          active:
            this.state.currentForm === 'packingList' &&
            this.state.dpLinearId === dp.dpLinearId,
          checked: isEditable ? this.state.valid.packingList : true,
          warn: discrepanciesSet.has('PACKING_LIST'),
          callback: wrapSubItemCallback(
            this.changeForm.bind(this, 'packingList', null, 'packingList')
          )
        }
      ]);

      if (
        this.state.lc.otherDocumentsRequired &&
        this.state.lc.otherDocumentsRequired.length > 0
      ) {
        const tmp = this.state.lc.otherDocumentsRequired.map(
          (otherDocObject, index) => {
            let documentName =
              get(otherDocObject, 'documentType') || t('common.label.otherDoc');
            return {
              id: `otherDoc${index}`,
              condition: isAllowedToSeeDetails,
              text: documentName,
              active:
                this.state.currentForm === 'otherDoc' &&
                this.state.clickedOtherDocsSubtype === documentName &&
                this.state.dpLinearId === dp.dpLinearId,
              editable: isEditable,
              index: index,
              checked: isEditable ? this.state.valid[documentName] : true,
              warn: discrepanciesSet.has(documentName),
              callback: wrapSubItemCallback(
                this.changeForm.bind(
                  this,
                  'otherDoc',
                  documentName,
                  `otherDoc${index}`
                )
              )
            };
          }
        );
        SUBDP = SUBDP.concat(tmp);
      }
    }

    const P2P = [
      {
        id: 'p2pdpmessage',
        condition:
          !(
            userService.currentRole === USER_ROLE.beneficiary &&
            this.state.form === ''
          ) && !this.state.isWithdrawn,
        checked: false,
        text: t('common.label.p2pMessage'),
        active: this.state.currentForm === 'p2pdpmessage',
        callback: wrapSubItemCallback(
          this.changeForm.bind(this, 'p2pdpmessage', null, null)
        )
      }
    ];

    return this.renderSidemenuItem(DP, SUBDP, P2P);
  }

  /**
   * Private function
   *
   * @private
   * @param {*} doc
   * @returns
   * @memberof DemandPresentationBase
   */
  $generateDocumentMap(doc) {
    const documentMap = new Map();
    if (doc && doc.requiredDocument) {
      doc.requiredDocument.forEach(docObject => {
        const docName = docObject.documentType;
        let docOptions = {
          docName: docName,
          mandatory: false,
          discrepancy: false,
          saved: false,
          changed: false,
          category: docName,
          service: null,
          description: docObject.description
        };

        switch (docName) {
          case 'INVOICE':
            docOptions.mandatory = true;
            docOptions.service = invoiceService;
            documentMap.set(docName, docOptions);
            break;

          case 'TRANSPORT_DOCUMENT_BOLERO':
            docOptions.mandatory = true;
            docOptions.docName = 'BOLERO TRANSPORT DOCUMENT';
            docOptions.service = new BOLService();
            documentMap.set(docName, docOptions);
            break;

          case 'TRANSPORT_DOCUMENT_OTHER':
            docOptions.mandatory = true;
            docOptions.docName = 'OTHER TRANSPORT DOCUMENT';
            docOptions.service = new BOLService();
            documentMap.set(docName, docOptions);
            break;

          case 'OTHER':
            if (doc.lc.otherDocumentsRequired) {
              doc.lc.otherDocumentsRequired.forEach(otherDocName => {
                let docName = '#' + otherDocName;
                docOptions.category = 'otherDoc';
                docOptions.docName = otherDocName;
                docOptions.service = new DocumentService(docName);
                documentMap.set(docName, docOptions);
              });
            }
            break;

          default:
            docOptions.docName = docName.replace(/_/g, ' ');
            docOptions.service = new DocumentService(docName);
            documentMap.set(docName, docOptions);
        }
      });
    }
    if (doc?.lc?._data?.props?.otherDocumentsRequired) {
      doc.lc._data.props.otherDocumentsRequired.forEach(docObject => {
        const docName = docObject.documentType;
        let docOptions = {
          docName: docName,
          mandatory: false,
          discrepancy: false,
          saved: false,
          changed: false,
          category: 'otherDoc',
          service: null,
          description: docObject.description
        };
        documentMap.set(docName, docOptions);
      });
    }
    return { documentMap };
  }

  getDocumentDescription(docName) {
    const doc = this.state.documentMap.get(docName);
    return get(doc, 'description');
  }

  $getCommentPayload() {
    return {
      comment: this.state.comment || ''
    };
  }

  $getDraftCommentPayload() {
    return {
      draftComment: DraftUtils.getDraftCommentPayload(this.state.draftComment)
    };
  }

  tmpInternalTracking() {
    return {
      discrepancies: [],
      errors: [],

      // DP
      // documents is where all the DP-related documents are stored, no matter it's madatory or optional
      valid: {},

      pageError: null,

      // CONTROL DOUBLE CONFIRMATION
      commentAndConfirm: false,
      callback: null
    };
  }

  // single place to generate the informations related to lc
  formatLcRelatedInformations(doc) {
    const output = {
      __doc__: doc,
      lc: {
        ...LcPipe.toForm(doc.lc._data.props),
        ref: doc.lc.ref,
        issueDate: doc.lc._data.issueDate,
        timezoneId: doc.lc._data.props.timezoneId,
        totalAmountDrawn: get(doc, 'lc._data.totalAmountDrawn'),
        bblHolder: doc.bblHolder
      },
      originalData: {
        issueDate: doc.lc._data.issueDate,
        props: {
          timezoneId: doc.lc._data.props.timezoneId
        }
      },
      defaultCurrency: get(doc, 'lc._data.props.amount').split(' ')[1] || '',
      files: get(doc, 'lc._data.props.attachments', [])
    };

    return output;
  }

  // single place to generate the informations related to dp discrepancies
  formatDPDiscrepancies(doc) {
    return {
      discrepancies: get(doc, 'discrepancies', [])
    };
  }

  // single place to generate the informations related to dp history
  formatDPHistory(doc) {
    let draftsAudit = [];
    let audits = doc.audits || [];
    let draft = get(doc, 'dp.drafts[0]');

    if (draft) {
      audits.unshift({
        drafts: draftsAudit
      });
    }

    return { audits };
  }

  // single place to generate the informations related to remittance instructions
  formatRemittanceInstructions(doc) {
    return {
      remittanceInstrByConfirmingBank: doc.remittanceInstrByConfirmingBank,
      remittanceInstrByNominatedBank: doc.remittanceInstrByNominatedBank,
      remittanceInstrByPresentingBank: doc.remittanceInstrByPresentingBank
    };
  }

  // single place to generate the informations related to dc instructions
  formatExportDCInstructions(doc) {
    return {
      exportDCInstructions: doc.exportDCInstructions
    };
  }

  // single place to generate the informations related to bill instructions
  formatBillInstructions(doc) {
    return {
      billInstructions: doc.billInstructions
        ? BillInstructionPipe.toForm(doc.billInstructions._data)
        : null,
      billInstructionsSaved:
        this.role === USER_ROLE.applicant && doc.billInstructions ? true : false
    };
  }

  // single place to generate the informations related to other transport doc
  formatOtherTransportDoc(doc, draftInDP) {
    const noneDocObj = {
      otherTransportDoc: null,
      originalOtherTransportDoc:
        this.role === USER_ROLE.beneficiary ? {} : undefined
    };
    if (!doc.digitalDocument) {
      return noneDocObj;
    }

    const draft =
      get(draftInDP, 'action.args.outsideTransferUpdate.billOfLading') || {};
    // draft object returns full object instead of nested properties
    const digitalDocumentObject = BOLPipe.toForm(
      get(doc, 'digitalDocument._data', {
        ...doc.digitalDocument,
        attachments: doc.digitalDocument.attachments
      })
    );

    digitalDocumentObject.props = {
      ...digitalDocumentObject.props,
      ...draft
    };

    if (digitalDocumentObject) {
      return {
        otherTransportDoc: digitalDocumentObject.props,
        originalOtherTransportDoc:
          this.role === USER_ROLE.beneficiary ? digitalDocumentObject : null
      };
    } else return noneDocObj;
  }

  // single place to generate the informations related to bolero
  formatBolero(doc) {
    const defaultDocObj = {
      bolero: null,
      originalBolero: this.role === USER_ROLE.beneficiary ? {} : undefined,
      boleroError: false,
      boleroUnknown: false
    };
    if (!doc.digitalDocument) {
      return defaultDocObj;
    }

    const digitalDocumentObject = BOLPipe.toForm(doc.digitalDocument._data);
    if (get(doc, 'digitalDocument._data.boleroProps')) {
      return {
        ...defaultDocObj,
        ...this.getTitleTransferalHistory(
          doc.titleTransferredHistories,
          get(doc, 'lc._data.props.parties.applicant')
        ),
        bolero: {
          ...BOLPipe.mapBoleroPropsToBoleroFormData(
            doc.digitalDocument._data.boleroProps,
            doc.digitalDocument._data.attachments
          ),
          stateId: doc.digitalDocument.ref,
          linearId: get(doc, '_bolLinId.id'),
          surrendered:
            this.role === USER_ROLE.applicant
              ? digitalDocumentObject.boleroProps.surrendered ||
                digitalDocumentObject.boleroProps.switchedToPaper
              : undefined
        }
      };
    } else return defaultDocObj;
  }

  formatEssDocs(doc, draftInDP) {
    const customers = get(doc, 'essDocs.customers');
    const eSet = get(doc, 'essDocs.eSetData.eSet');
    const isActive = get(doc, 'essDocs.eSetData.isActive');
    const isReturned = get(doc, 'essDocs.eSetData.isReturned');
    const draftArgs = get(doc, 'essDocs.eSetData.eSet.draft.payload');
    const draftFlow = get(doc, 'essDocs.eSetData.eSet.draft.flowName');
    const draftFlowInDP = get(draftInDP, 'action.flow');

    if (doc.documentsSource !== 'ESSDOCS' || !customers || !eSet) {
      return {
        essDocs: {}
      };
    }

    const userRole =
      DPUtils.getCurrentRoleFromDP(get(doc, 'dp'), userService.identity) ||
      USER_ROLE.beneficiary;
    const isAcceptedByIssuingBank = [
      DP_STATUS.ISSUING_BANK_ACCEPTED,
      DP_STATUS.ISSUING_BANK_SET_DUEDATE
    ].includes(doc?.dp?._data?.status);
    const formData = EssDocsUtils.buildEssDocsFormData(
      eSet,
      isActive,
      isReturned,
      customers
    );

    if (userRole === USER_ROLE.presentingBank) {
      // special case for presenting bank: presenting bank can only view eSet
      // pre-fill the nextTransferType for it when it is in blankEndorse
      // toOrder is blocked from beneficiary side, so no need to pre-fill in this case.
      if (
        formData.detail.currentTransferType.type ===
          ESS_DOCS_TRANSFER_TYPE.BLANK_ENDORSEMENT ||
        formData.detail.currentTransferType.type ===
          ESS_DOCS_TRANSFER_TYPE.RETURNED
      ) {
        formData.detail.nextTransferType = {
          type: ESS_DOCS_TRANSFER_TYPE.BLANK_ENDORSEMENT
        };
      }
    }

    switch (draftFlow) {
      case ESS_DOCS_DRAFT_FLOW.RETURN:
        formData.detail.returnReason = draftArgs.selectedReturnReason;
        break;
      case ESS_DOCS_DRAFT_FLOW.SURRENDER:
        formData.detail.surrenderInstructions = {
          deliveryAt: draftArgs.deliveryAt,
          additionalDischargeDetails: draftArgs.additionalDischargeDetails
        };
        break;
    }

    const formStatus = EssDocsUtils.getInitialFormStatus(
      formData,
      isActive,
      userRole,
      draftFlow,
      draftFlowInDP,
      isAcceptedByIssuingBank
    );

    return {
      essDocs: {
        formData,
        formStatus,
        eSetActions: get(doc, 'essDocs.eSetActions'),
        draft: get(doc, 'essDocs.eSetData.eSet.draft')
      }
    };
  }

  // single place to generate the informations related to advice of refusal
  formatAdviceOfRefusal(doc) {
    let defaultAdviceOfRefusal = {};

    if (
      !(
        doc.adviceOfRefusalByIssuingBank &&
        doc.adviceOfRefusalByConfirmingBank &&
        doc.adviceOfRefusalByNominatedBank
      )
    ) {
      defaultAdviceOfRefusal = {
        preset: true,
        senderTrn: get(doc, 'lc._data.props.issuedLCRef'),
        presentingBankRef: get(doc, 'lc._data.props.advisedLCRef'),
        dateOfUtilisation: get(doc, 'dp._data.presentationDate'),
        amountOfUtilisation: get(doc, 'invoice.amountOfUtilisation')
      };
    }

    return {
      adviceOfRefusalByIssuingBank: doc.adviceOfRefusalByIssuingBank,
      adviceOfRefusalByConfirmingBank: doc.adviceOfRefusalByConfirmingBank,
      adviceOfRefusalByNominatedBank: doc.adviceOfRefusalByNominatedBank,
      ...defaultAdviceOfRefusal
    };
  }

  // single place to generate the informations related to other docs
  formatOtherDocs(doc, draftInDp) {
    const merged = merge(
      doc.otherDocs,
      get(draftInDp, 'action.args.outsideTransferUpdate.otherDocs')
    );
    return {
      otherDocs: merged,
      clickedOtherDocsSubtype: null
    };
  }

  // single place to generate the informations related to packing list
  formatPackingList(doc, draftInDP) {
    const draft =
      get(draftInDP, 'action.args.outsideTransferUpdate.packingList') || {};
    return {
      packingList: {
        ...doc.packingList,
        ...draft
      }
    };
  }

  // single place to generate the informations related to certificate of origins
  formatCertOfOrigin(doc, draftInDP) {
    const draft =
      get(draftInDP, 'action.args.outsideTransferUpdate.certOfOrigin') || {};
    return {
      certificateOfOrigin: {
        ...doc.certOfOrigin,
        ...draft
      }
    };
  }

  // single place to generate the informations related to invoice
  formatInvoice(doc, draftInDP) {
    // To map mode of transfer from draft if any
    const draftInvoices =
      draftInDP?.action?.args?.outsideTransferUpdate?.invoiceProperties ?? [];
    if (draftInvoices.length > 0) {
      const invoiceList = get(doc, 'invoice._data.props');
      invoiceList.map((invoice, index) => {
        const draftInvoice = find(draftInvoices, { index });
        if (draftInvoice?.transferMode) {
          invoice[TRANSFERRED_OUTSIDE_OF_CONTOUR_KEYS.TRANSFER_MODE] =
            draftInvoice.transferMode;
          invoice[TRANSFERRED_OUTSIDE_OF_CONTOUR_KEYS.TRANSFER_REFERENCE] =
            draftInvoice.transferReference;
        }
      });
    }

    return {
      invoice: {
        applicant: get(doc, 'lc._data.props.parties.applicant'),
        beneficiary: get(doc, 'lc._data.props.parties.beneficiary'),
        ...get(doc, 'invoice._data')
      },
      invoiceIndex: 0,
      originalInvoice:
        this.role === USER_ROLE.beneficiary
          ? get(doc, 'invoice._data', {})
          : null,
      validInvoiceSet: new Set()
    };
  }

  // single place to generate the information related to maturity date
  formatMaturityDate(doc) {
    return {
      maturityDate: get(doc, 'dp._data.maturityDate')
    };
  }

  // single place to generate the external docs if user select essDocs
  formatExternalDocs(doc) {
    return {
      externalDocs: get(doc, 'externalDocs')
    };
  }

  // single place to generate the documents source
  formatDocumentsSource(doc) {
    return {
      documentsSource: get(doc, 'dp._data.documentsSource')
    };
  }

  // single place to generate the correct form view do display
  getFormViewFromDPAndDraft(dp, draft, essDocs, essDocsDraft) {
    let form = dp ? 'view' : '';
    let userType = this.userType;

    // DEVNOTE: This method will determine component to render within the form.
    // Any actions prevention or permissions check should be done here.
    if (DPUtils.hasPartyAction(dp)) {
      if (dp && userService.isMaker()) {
        switch (dp._data.status) {
          case DP_STATUS.APPLICANT_WAIVED_DISCREPANCIES:
            if (userType === USER_TYPE.issuer) {
              form = 'waive';
            }
            break;
          case DP_STATUS.ISSUING_BANK_ACCEPTED:
            if (userType === USER_TYPE.issuer) {
              form = 'advise_actionView';
            }
            break;
          case DP_STATUS.APPLICANT_TO_REVIEW_DISCREPANCIES:
            if (userType === USER_TYPE.applicant) {
              form = 'approve';
            }
            break;
          case DP_STATUS.APPLICANT_REJECTED_DISCREPANCIES:
            if (userType === USER_TYPE.issuer) {
              form = 'return_actionView';
            }
            break;
          case DP_STATUS.BANK_TO_REVIEW:
            if (userType === USER_TYPE.adviser) {
              if (
                get(essDocs, 'eSetData.isActive') &&
                get(essDocs, 'eSetData.eSet.status') ===
                  ESS_DOCS_STATUS.ENDORSEMENT_RETURNED
              ) {
                form = 'essDocs_revertEndorsement_actionView';
              } else {
                // TODO: make it consistent with issuer so that adviser should select an action first before input
                form = 'approve';
              }
            } else if (userType === USER_TYPE.issuer) {
              form = 'approve_actionView';
            }
            break;

          case DP_STATUS.BENEFICIARY_TO_RESUBMIT:
            if (userType === USER_TYPE.beneficiary) {
              if (
                get(essDocs, 'eSetData.isActive') &&
                get(essDocs, 'eSetData.eSet.status') ===
                  ESS_DOCS_STATUS.ENDORSEMENT_RETURNED
              ) {
                form = 'essDocs_revertEndorsement_actionView';
              } else {
                form = 'revise';
              }
            }
            break;
          case DP_STATUS.ISSUING_BANK_RELEASED:
            if (
              userType === USER_TYPE.issuer &&
              FeatureToggle.CLOSE_DP_AFTER_DOC_RELEASED
            ) {
              form = 'close';
            }
            break;
          case DP_STATUS.ISSUING_BANK_SET_DUEDATE:
            if (userType === USER_TYPE.issuer) {
              form = 'release_actionView';
            }
            break;
          default:
            form = 'view';
        }
      }

      if (draft) {
        const flow = draft.action.flow;
        const validatedBy = draft.action.validatedBy;
        form = dpsService.getDpDraftForm(form, flow, validatedBy);
      } else if (essDocsDraft) {
        const validatedBy = essDocsDraft.validationSteps;
        form = EssDocsUtils.getDraftStatusForUser(validatedBy);
      }
    }

    return form;
  }

  getTitleTransferalHistory(bolHistory, owner) {
    if (bolHistory.length === 0) {
      return {};
    }

    let titleTransferred = false;
    if (owner && bolHistory[bolHistory.length - 1].holder === owner) {
      titleTransferred = true;
    }

    let theLatestHistory = bolHistory[bolHistory.length - 1];
    let errorSet = new Set([BoleroErrorMap.TIMEDOUT, BoleroErrorMap.OTHER]);
    let hasError = errorSet.has(hasBoleroError(theLatestHistory));
    let isUnknown =
      theLatestHistory.boleroProps &&
      theLatestHistory.boleroProps.requestMessageStatus === 'Unknown';

    return {
      titleTransferred:
        this.role === USER_ROLE.applicant ? titleTransferred : undefined,
      boleroError: hasError,
      boleroUnknown: isUnknown
    };
  }

  // Defaut essDocs reference to issued LC reference,
  // can be overrides in extending class.
  requestForwardEssDocs() {
    const nextParty = this.state.presentThrough || this.state.presentTo;
    return essDocsService.requestForwardEssDocs(
      this.getEssDocData(),
      nextParty,
      true,
      get(this.state.__doc__, 'lc._data.props.issuedLCRef')
    );
  }

  previewDraftUpdate = async callback => {
    const essDocsData = this.getEssDocData();
    this.setState({ errors: [] });
    this.commentAndConfirm();

    if (this.state.draft?.action?.flow === DP_DRAFT_FLOW.BANK_FORWARD) {
      let lcReference;

      const dpRole = DPUtils.getCurrentRoleFromDP(
        this.state.__doc__?.dp,
        userService.identity
      );
      switch (dpRole) {
        case USER_ROLE.presentingBank:
          lcReference = this.state.presentingBankLCRef?.trim();
          break;
        case USER_ROLE.nominatedBank:
          lcReference = this.state.nomBankLCRef?.trim();
          break;
        case USER_ROLE.confirmingBank:
          lcReference = get(
            this.state.__doc__,
            'lc._data.props.confirmedLCRef'
          );
          break;
      }

      if (!lcReference) {
        this.setState({
          errors: [new Error('common.error.completeAllRequiredFields')]
        });
        return;
      }
    }

    if (
      this.state.documentsSource === 'ESSDOCS' &&
      EssDocsUtils.isHolder(this.state.essDocs?.formData) &&
      essDocsData &&
      [
        DP_DRAFT_FLOW.BENEFICIARY_SUBMIT,
        DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT,
        DP_DRAFT_FLOW.BANK_FORWARD,
        DP_DRAFT_FLOW.BANK_RETURN,
        DP_DRAFT_FLOW.ISSUING_BANK_RELEASE_DOCUMENTS,
        DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC
      ].includes(get(this.state.draft, 'action.flow'))
    ) {
      if (
        [
          DP_DRAFT_FLOW.BENEFICIARY_SUBMIT,
          DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT
        ].includes(get(this.state.draft, 'action.flow'))
      ) {
        if (!this.state.amountDrawn) {
          this.setState({ errors: [new Error('Missing drawing amount')] });
          return;
        }
      }

      if (
        [
          DP_DRAFT_FLOW.BENEFICIARY_SUBMIT,
          DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT,
          DP_DRAFT_FLOW.BANK_FORWARD
        ].includes(get(this.state.draft, 'action.flow'))
      ) {
        let essDocsCustomers = {};

        loadingService.show();
        try {
          essDocsCustomers = await httpService.listEssDocsCustomers();
        } catch (e) {
          essDocsCustomers = {};
        }
        loadingService.hide();

        if (this.state.presentTo && !essDocsCustomers[this.state.presentTo]) {
          this.setState({
            errors: [new Error('common.error.unknownPresentToBank')]
          });
          return;
        } else if (
          this.state.presentThrough &&
          !essDocsCustomers[this.state.presentThrough]
        ) {
          this.setState({
            errors: [new Error('common.error.unknownPresentingBank')]
          });
          return;
        }
      }

      const { isValid, errorNotifications } = EssDocsUtils.validate(
        essDocsData.formData,
        essDocsData.formStatus
      );
      if (!isValid) {
        this.setState({ errors: errorNotifications });
        return;
      }

      if (
        userService.isMaker() &&
        userService.isChecker() &&
        userService.isApprover()
      ) {
        // only forward essDocs flow requires 2FA before preview for makercheckerapprover
        try {
          switch (this.state.draft.action.flow) {
            case DP_DRAFT_FLOW.BENEFICIARY_SUBMIT:
            case DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT: {
              if (!(await essDocsService.createConfirm2FAWindow())) {
                return;
              }

              this.setState({ isEssDocsFormDisabled: true });
              await this.requestForwardEssDocs();
              this.setState({ canCancelPreview: false });
              break;
            }
          }
        } catch (err) {
          this.setState({ errors: [err] });
          return;
        }
      }
    }

    if (
      [
        DP_DRAFT_FLOW.BENEFICIARY_SUBMIT,
        DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT
      ].includes(get(this.state.draft, 'action.flow'))
    ) {
      this.setState({ showDisclaimer: true });
    }

    this.preview(callback);
  };

  preview = callback => {
    const { t } = this.props;
    this.setState(state => ({
      currentForm: 'dppreview',
      previousForm: state.currentForm,
      callback
    }));

    const sortedDps =
      this.state.dps &&
      Object.keys(this.state.dps).sort(
        (a, b) =>
          (this.state.dps[a].presentationDate || a) -
          (this.state.dps[b].presentationDate || b)
      );
    const index = sortedDps.indexOf(`${this.state.dpLinearId}`) + 1;

    formHeaderService.setTitle(
      `${t('common.button.preview')} ${t('common.label.dpWithIndex', {
        index
      })}`,
      null
    );
    browserService.scrollToTop();
  };

  cancelPreview = () => {
    this.setState(state => ({
      currentForm: state.previousForm,
      previousForm: null,
      showDisclaimer: false
    }));
    browserService.scrollToTop();
  };

  doubleConfirmByModal = (draftAction, callback) => () => {
    draftService
      .launchConfirmDraftModal(draftAction)
      .then(draftComment => this.setState({ draftComment }, callback));
  };

  prepareRejectDraft = async () => {
    if (
      this.state.documentsSource === 'ESSDOCS' &&
      EssDocsUtils.isHolder(this.state.essDocs?.formData)
    ) {
      try {
        switch (this.state.draft.flowName) {
          case ESS_DOCS_DRAFT_FLOW.SURRENDER:
            await essDocsService.cancelSurrenderEssDocs(this.getEssDocData());
            this.props.history.push('/ui/request/lclist');
            // not a DP action in contour, return to avoid rejecting the draft.
            return;
          case ESS_DOCS_DRAFT_FLOW.REVERT_ENDORSEMENT:
            await essDocsService.cancelRevertEndorsementEssDocs(
              this.getEssDocData()
            );
            this.props.history.push('/ui/request/lclist');
            // not a DP action in contour, return to avoid rejecting the draft.
            return;
        }

        switch (this.state.draft.action.flow) {
          case DP_DRAFT_FLOW.BENEFICIARY_SUBMIT:
          case DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT:
          case DP_DRAFT_FLOW.BANK_FORWARD:
          case DP_DRAFT_FLOW.ISSUING_BANK_RELEASE_DOCUMENTS:
          case DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC:
            await essDocsService.cancelForwardEssDocs(this.getEssDocData());
            break;
          case DP_DRAFT_FLOW.BANK_RETURN:
            await essDocsService.cancelReturnEssDocs(this.getEssDocData());
            break;
        }
      } catch (err) {
        loadingService.show();
        const eSetActions = await httpService
          .getESetActions(
            this.getEssDocData()?.formData?.detail?.eSetId?.parcelId
          )
          .catch(() => ({
            apiActions: [],
            draftActions: []
          }));
        loadingService.hide();

        this.setState(prevState => ({
          errors: [err],
          essDocs: {
            ...prevState.essDocs,
            eSetActions
          }
        }));
        return;
      }
    }
    this.rejectDraft();
  };

  rejectDraft = async (draftId = this.state.draftId) => {
    await this.promiseWrapper(
      draftService.responseDraft(draftId, {
        reject: true,
        ...this.$getDraftCommentPayload()
      })
    );
  };

  prepareApproveDraft = async () => {
    if (
      this.state.documentsSource === 'ESSDOCS' &&
      EssDocsUtils.isHolder(this.state.essDocs?.formData)
    ) {
      try {
        switch (this.state.draft.flowName) {
          case ESS_DOCS_DRAFT_FLOW.SURRENDER:
            await essDocsService.approveSurrenderEssDocs(this.getEssDocData());
            this.props.history.push('/ui/request/lclist');
            // not a DP action in contour, return to avoid approving the draft.
            return;
          case ESS_DOCS_DRAFT_FLOW.REVERT_ENDORSEMENT:
            await essDocsService.approveRevertEndorsementEssDocs(
              this.getEssDocData()
            );
            this.props.history.push('/ui/request/lclist');
            // not a DP action in contour, return to avoid approving the draft.
            return;
        }
        switch (this.state.draft.action.flow) {
          case DP_DRAFT_FLOW.BENEFICIARY_SUBMIT:
          case DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT:
          case DP_DRAFT_FLOW.BANK_FORWARD:
          case DP_DRAFT_FLOW.ISSUING_BANK_RELEASE_DOCUMENTS:
          case DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC:
            await essDocsService.approveForwardEssDocs(this.getEssDocData());
            break;
          case DP_DRAFT_FLOW.BANK_RETURN:
            await essDocsService.approveReturnEssDocs(this.getEssDocData());
            break;
        }
      } catch (err) {
        loadingService.show();
        const eSetActions = await httpService
          .getESetActions(
            this.getEssDocData()?.formData?.detail?.eSetId?.parcelId
          )
          .catch(() => ({
            apiActions: [],
            draftActions: []
          }));
        loadingService.hide();

        this.setState(prevState => ({
          errors: [err],
          essDocs: {
            ...prevState.essDocs,
            eSetActions
          }
        }));
        return;
      }
    }

    this.approveDraft();
  };

  approveDraft = async (draftId = this.state.draftId) => {
    await this.promiseWrapper(
      draftService.responseDraft(draftId, {
        ...this.$getDraftCommentPayload()
      })
    );
  };

  deleteDraft = async (draftId = this.state.draftId) => {
    await this.promiseWrapper(draftService.deleteDraft(draftId));
  };

  renderDCDraftButtons() {
    let buttons = [];
    const { t } = this.props;
    switch (this.state.dcForm) {
      // no draftEdit button for lc cancellation use LCCancellationAction
      case 'draftVerify':
        buttons = [
          {
            condition: true,
            text: t('common.button.decline'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirmByModal(DRAFT_ACTION.REJECT, () =>
              this.rejectDraft(this.state.dcDraftId)
            )
          },
          {
            condition: true,
            text: t('common.button.verify'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirmByModal(DRAFT_ACTION.VERIFY, () =>
              this.approveDraft(this.state.dcDraftId)
            )
          }
        ];
        break;

      case 'draftApprove':
        buttons = [
          {
            condition: true,
            text: t('common.button.decline'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirmByModal(DRAFT_ACTION.REJECT, () =>
              this.rejectDraft(this.state.dcDraftId)
            )
          },
          {
            condition: true,
            text: t('common.button.approve'),
            primary: true,
            disabled: this.state.loading,
            callback: this.doubleConfirmByModal(DRAFT_ACTION.APPROVE, () =>
              this.approveDraft(this.state.dcDraftId)
            )
          }
        ];
        break;
    }

    return buttons.length > 0 ? (
      <div className="dp-action-row dp-buttons">
        {this.renderActionButton(buttons)}
      </div>
    ) : null;
  }

  renderDPDraftButtons() {
    let buttons = [];
    const { t } = this.props;
    const isPreviewing = this.state.currentForm === 'dppreview';

    if (
      this.state.documentsSource === 'ESSDOCS' &&
      EssDocsUtils.isHolder(this.state.essDocs?.formData) &&
      ([
        DP_DRAFT_FLOW.BENEFICIARY_SUBMIT,
        DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT,
        DP_DRAFT_FLOW.ISSUING_BANK_RELEASE_DOCUMENTS,
        DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC,
        DP_DRAFT_FLOW.BANK_RETURN,
        DP_DRAFT_FLOW.BANK_FORWARD
      ].includes(get(this.state.draft, 'action.flow')) ||
        [
          ESS_DOCS_DRAFT_FLOW.SURRENDER,
          ESS_DOCS_DRAFT_FLOW.REVERT_ENDORSEMENT
        ].includes(get(this.state.draft, 'flowName'))) &&
      !userService.hasEssDocsAccount()
    ) {
      buttons = [];
    } else {
      let canUpdate = true;
      let canVerify = true;
      let canApprove = true;
      let canReject = true;

      if (
        this.state.documentsSource === 'ESSDOCS' &&
        EssDocsUtils.isHolder(this.state.essDocs?.formData) &&
        this.getEssDocData()?.draft?.flowName
      ) {
        const currentDraftAction = (
          this.getEssDocData()?.eSetActions?.draftActions ?? []
        ).find(it => it.flowName === this.getEssDocData()?.draft?.flowName);
        canUpdate = !!currentDraftAction?.approveActions?.includes('CREATE');
        canVerify = !!currentDraftAction?.approveActions?.includes('CHECK');
        canApprove = !!currentDraftAction?.approveActions?.includes('APPROVE');
        canReject = !!currentDraftAction?.canReject;
      }

      switch (this.state.form) {
        case 'draftEdit':
          buttons = [
            {
              condition: !isPreviewing,
              text: t('common.button.discard'),
              primary: true,
              disabled: this.state.loading,
              callback: this.doubleConfirmByModal(
                DRAFT_ACTION.DELETE,
                this.deleteDraft
              )
            },
            {
              condition: !isPreviewing && canUpdate,
              text: t('common.button.update'),
              primary: true,
              disabled: this.state.loading,
              callback: this.previewDraftUpdate.bind(this, this.updateDraft)
            }
          ];
          break;

        case 'draftVerify':
          buttons = [
            {
              condition: !isPreviewing && canReject,
              text: t('common.button.decline'),
              primary: true,
              disabled: this.state.loading,
              callback: this.doubleConfirmByModal(
                DRAFT_ACTION.REJECT,
                this.prepareRejectDraft
              )
            },
            {
              condition: !isPreviewing && canVerify,
              text: t('common.button.verify'),
              primary: true,
              disabled: this.state.loading,
              callback: this.doubleConfirmByModal(
                DRAFT_ACTION.VERIFY,
                this.prepareApproveDraft
              )
            },
            {
              // for checker-approver to approve essDocs again after 2nd 2FA failure
              // at that time DP: draftVerify, but essDocs: draftApprove
              condition:
                !isPreviewing &&
                userService.isChecker() &&
                userService.isApprover() &&
                !canVerify &&
                canApprove,
              text: t('common.button.approve'),
              primary: true,
              disabled: this.state.loading,
              callback: this.doubleConfirmByModal(
                DRAFT_ACTION.APPROVE,
                this.prepareApproveDraft
              )
            }
          ];
          break;

        case 'draftApprove':
          buttons = [
            {
              condition: !isPreviewing && canReject,
              text: t('common.button.decline'),
              primary: true,
              disabled: this.state.loading,
              callback: this.doubleConfirmByModal(
                DRAFT_ACTION.REJECT,
                this.prepareRejectDraft
              )
            },
            {
              condition: !isPreviewing && canApprove,
              text: t('common.button.approve'),
              primary: true,
              disabled: this.state.loading,
              callback: this.doubleConfirmByModal(
                DRAFT_ACTION.APPROVE,
                this.prepareApproveDraft
              )
            }
          ];
          break;
      }
    }

    return buttons.length > 0 ? (
      <div className="dp-action-row dp-buttons">
        {this.renderActionButton(buttons)}
      </div>
    ) : null;
  }

  getEssDocData() {
    return this.state.essDocs;
  }

  changeESet = (data, errors) => {
    if (errors) {
      this.setState({
        errors
      });
    } else {
      this.setState(
        {
          valid: { ...this.state.valid, essDocs: true },
          essDocs: data
        },
        nextDocument
      );
    }
  };

  getInterimStatusInfo = () => {
    if (!/p2p(dp)?message/.test(this.state.currentForm)) {
      if (this.state?.container?.toUpperCase() === 'LC') {
        return (
          this.state.interimStatus?.loc || this.state.interimStatus?.locApp
        );
      }

      if (this.state?.container?.toUpperCase() === 'DP') {
        return this.state.interimPresentationStatus?.[this.state.dpLinearId];
      }
    }
    return null;
  };
}

export default DemandPresentationBase;
