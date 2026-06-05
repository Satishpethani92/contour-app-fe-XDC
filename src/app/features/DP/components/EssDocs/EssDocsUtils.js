import { get } from 'lodash';

import { DP_DRAFT_FLOW, DP_STATUS } from '../../../../constant/DP';
import { DRAFT_STATUS } from '../../../../constant/Draft';
import {
  ESS_DOCS_DRAFT_FLOW,
  ESS_DOCS_FORM_STATUS,
  ESS_DOCS_STATUS,
  ESS_DOCS_TRANSFER_TYPE
} from '../../../../constant/EssDocs';
import { USER_ROLE } from '../../../../../appv2/constant/User';
import { definitionsPipe } from '../../../../pipes';
import { userService } from '../../../../services';
import DraftUtils from '../../../../../appv2/utils/DraftUtils';
import { draftHasSufficientEndorsement } from 'src/appv2/utils/api/draft';

const getCustomerId = (customers, identity) =>
  get(customers, [identity, 'customerId']);

const canEditEssDocs = (dpStatus, currentRole) => {
  if (!dpStatus && currentRole === USER_ROLE.beneficiary) {
    return true;
  }

  switch (dpStatus) {
    case DP_STATUS.BANK_TO_REVIEW:
      return [
        USER_ROLE.presentingBank,
        USER_ROLE.confirmingBank,
        USER_ROLE.nominatedBank
      ].includes(currentRole);
    case 'Creation':
    case DP_STATUS.BENEFICIARY_TO_RESUBMIT:
      return currentRole === USER_ROLE.beneficiary;
    case DP_STATUS.ISSUING_BANK_RELEASED:
      return currentRole === USER_ROLE.applicant;
    case DP_STATUS.ISSUING_BANK_ACCEPTED:
    case DP_STATUS.ISSUING_BANK_SET_DUEDATE:
      return currentRole === USER_ROLE.issuingBank;
    default:
      return false;
  }
};

const isHolder = formData => formData?.detail?.isActive;
const isToOrderParty = formData =>
  formData.detail.currentTransferType.type ===
    ESS_DOCS_TRANSFER_TYPE.TO_ORDER &&
  formData.detail.currentTransferType.endorsee === userService.identity;
const isReturnToParty = formData =>
  formData.detail.currentTransferType.type ===
    ESS_DOCS_TRANSFER_TYPE.RETURNED &&
  (formData.detail.currentTransferType.endorsee === userService.identity || // to-order party before return
    formData.detail.currentTransferType.endorsee === null); // blank endorsement before return

/**
 * to determine whether the essDocs can be transferred (holder blank endorse or holder-to-order)
 * @param formData
 * @param draft: optional
 */
const canTransfer = (formData, draft = {}) =>
  isHolder(formData) &&
  ((formData.detail.status === ESS_DOCS_STATUS.TITLE_HELD &&
    (formData.detail.currentTransferType.type ===
      ESS_DOCS_TRANSFER_TYPE.BLANK_ENDORSEMENT ||
      isToOrderParty(formData) ||
      isReturnToParty(formData))) ||
    (formData.detail.status === ESS_DOCS_STATUS.CONTOUR_DRAFTED &&
      [
        ESS_DOCS_DRAFT_FLOW.BLANK_ENDORSE,
        ESS_DOCS_DRAFT_FLOW.TO_ORDER
      ].includes(draft?.flowName)));

const canSurrender = (formData, userRole) =>
  userRole === USER_ROLE.applicant &&
  formData.detail.status === ESS_DOCS_STATUS.TITLE_HELD;
const isSurrendered = formData =>
  formData.detail.status === ESS_DOCS_STATUS.PRODUCED;
const isRevertEndorsementRequired = formData =>
  formData.detail.status === ESS_DOCS_STATUS.ENDORSEMENT_RETURNED;

/**
 * return form data for EssDocsForm
 * @param eSet: ESetWithDocuments from essDocs get eSet API
 * @param isActive: true means the current user can make action on the eSet
 * @param isReturned
 * @param customers: customer map from essDocs customer API
 */
const buildEssDocsFormData = (eSet, isActive, isReturned, customers) => ({
  detail: {
    eSetId: {
      parcelId: get(eSet, 'props.parcelId'),
      parcelRef: get(eSet, 'props.parcelRef')
    },
    isActive: isActive,
    status: get(eSet, 'status'),
    documentList: get(eSet, 'documents', []).map(doc => ({
      ...doc,
      parcelId: get(eSet, 'props.parcelId')
    })),
    currentTransferType: getCurrentTransferTypeFromESet(
      eSet,
      isReturned,
      customers
    ),
    nextTransferType: getNextTransferTypeFromESet(eSet, customers),
    returnReason: get(eSet, 'draft.payload.selectedReturnReason'),
    surrenderInstructions: {
      deliveryAt: get(eSet, 'draft.payload.deliveryAt'),
      additionalDischargeDetails: get(
        eSet,
        'draft.payload.additionalDischargeDetails'
      )
    }
  }
});

const buildCustomerIdToIdentityMap = customers =>
  new Map(
    Object.entries(customers || {}).map(([key, value]) => [
      get(value, 'customerId'),
      key
    ])
  );

const getCurrentTransferTypeFromESet = (eSet, isReturned, customers) => {
  const toParty = get(eSet, 'props.toParty');
  const toPartyId = get(eSet, 'props.toPartyId');
  const endorsee =
    (toPartyId && buildCustomerIdToIdentityMap(customers).get(toPartyId)) ??
    toPartyId;
  if (isReturned) {
    return {
      type: ESS_DOCS_TRANSFER_TYPE.RETURNED,
      endorsee: endorsee
    };
  }

  if (toParty === 'To Order') {
    return {
      type: ESS_DOCS_TRANSFER_TYPE.BLANK_ENDORSEMENT
    };
  } else if (toPartyId && toParty !== 'To Order') {
    return {
      type: ESS_DOCS_TRANSFER_TYPE.TO_ORDER,
      endorsee: endorsee
    };
  } else {
    return {};
  }
};

const getNextTransferTypeFromESet = (eSet, customers) => {
  if (eSet.draft) {
    const toParty = get(eSet, 'props.toParty');
    const toPartyId = get(eSet, 'props.toPartyId');

    switch (eSet.draft.flowName) {
      case ESS_DOCS_DRAFT_FLOW.BLANK_ENDORSE:
        return {
          type: ESS_DOCS_TRANSFER_TYPE.BLANK_ENDORSEMENT
        };
      case ESS_DOCS_DRAFT_FLOW.TO_ORDER:
        return {
          type: ESS_DOCS_TRANSFER_TYPE.TO_ORDER,
          endorsee: eSet.draft.payload?.toOrderParty
        };
      case ESS_DOCS_DRAFT_FLOW.SEND_ORIGINAL:
        return {
          type: ESS_DOCS_TRANSFER_TYPE.TO_ORDER,
          endorsee:
            buildCustomerIdToIdentityMap(customers).get(toPartyId) || toParty
        };
      case ESS_DOCS_DRAFT_FLOW.RETURN:
        return {
          type: ESS_DOCS_TRANSFER_TYPE.RETURNED
        };
      default:
        return {};
    }
  } else {
    return {};
  }
};

const initialFormData = {
  detail: {
    eSetId: {},
    isActive: false,
    status: null,
    documentList: [],
    currentTransferType: {},
    nextTransferType: {},
    returnReason: '',
    surrenderInstructions: {}
  }
};

const validate = (formData, formStatus, dpRole) => {
  let isValid = true;
  let errorNotifications = [];
  const detailErrors = {};
  const errors = {};

  if (dpRole === USER_ROLE.beneficiary && !formData) {
    return {
      isValid: false
    };
  }

  if (!isHolder(formData)) {
    return { isValid, errors, errorNotifications };
  }

  switch (formStatus) {
    case ESS_DOCS_FORM_STATUS.essDocs_transfer:
      if (!get(formData, 'detail.nextTransferType.type')) {
        isValid = false;
        pushError(
          detailErrors,
          'nextTransferType',
          'features.DP.components.EssDocs.EssDocsUtils.error.missingNextTransferType'
        );
      }
      if (
        get(formData, 'detail.nextTransferType.type') ===
          ESS_DOCS_TRANSFER_TYPE.TO_ORDER &&
        !get(formData, 'detail.nextTransferType.endorsee')
      ) {
        isValid = false;
        pushError(
          detailErrors,
          'nextTransferType',
          'features.DP.components.EssDocs.EssDocsUtils.error.missingToOrderParty'
        );
      }
      break;
    case ESS_DOCS_FORM_STATUS.essDocs_return:
      if (!get(formData, 'detail.returnReason')) {
        isValid = false;
        pushError(
          detailErrors,
          'returnReason',
          'features.DP.components.EssDocs.EssDocsUtils.error.missingReturnReason'
        );
      }
      break;
  }

  if (Object.keys(detailErrors).length > 0) {
    errors.detail = detailErrors;
  }

  if (!isValid) {
    errorNotifications = [new Error('common.error.completeAllRequiredFields')];
  }

  return { isValid, errors, errorNotifications };
};

const pushError = (errors, fieldName, error) => {
  if (errors[fieldName]) {
    errors[fieldName].push(error);
  } else {
    errors[fieldName] = [error];
  }
};

const getInitialFormStatus = (
  formData,
  isActive,
  userRole,
  draftFlow,
  draftFlowInDP,
  isAcceptedByIssuingBank
) => {
  if (!isActive) {
    return ESS_DOCS_FORM_STATUS.essDocs_view;
  }

  switch (draftFlowInDP) {
    case DP_DRAFT_FLOW.APPLICANT_WAIVE_DISCREPANCIES:
    case DP_DRAFT_FLOW.APPLICANT_REJECT_DISCREPANCIES:
    case DP_DRAFT_FLOW.ISSUING_BANK_CLOSE:
    case DP_DRAFT_FLOW.ISSUING_BANK_ACCEPT_PRESENTATION:
    case DP_DRAFT_FLOW.ISSUING_BANK_NOTIFY_DISCREPANCIES:
    case DP_DRAFT_FLOW.ISSUING_BANK_ACCEPT_WAIVER:
    case DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE:
      return ESS_DOCS_FORM_STATUS.essDocs_view;
    case DP_DRAFT_FLOW.BANK_RETURN:
      return isHolder(formData)
        ? ESS_DOCS_FORM_STATUS.essDocs_return
        : ESS_DOCS_FORM_STATUS.essDocs_view;
  }

  switch (draftFlow) {
    case ESS_DOCS_DRAFT_FLOW.SEND_ORIGINAL:
      return ESS_DOCS_FORM_STATUS.essDocs_view;
    case ESS_DOCS_DRAFT_FLOW.RETURN:
      return isHolder(formData)
        ? ESS_DOCS_FORM_STATUS.essDocs_return
        : ESS_DOCS_FORM_STATUS.essDocs_view;
    case ESS_DOCS_DRAFT_FLOW.SURRENDER:
      return ESS_DOCS_FORM_STATUS.essDocs_surrender_input;
    case ESS_DOCS_DRAFT_FLOW.REVERT_ENDORSEMENT:
      return ESS_DOCS_FORM_STATUS.essDocs_view;
    case ESS_DOCS_DRAFT_FLOW.BLANK_ENDORSE:
    case ESS_DOCS_DRAFT_FLOW.TO_ORDER:
      return ESS_DOCS_FORM_STATUS.essDocs_transfer;
    default:
      if (isHolder(formData)) {
        if (canSurrender(formData, userRole)) {
          return ESS_DOCS_FORM_STATUS.essDocs_surrender_actionView;
        }
        if (userRole === USER_ROLE.presentingBank) {
          // special case for presenting bank: presenting bank can only view eSet
          return ESS_DOCS_FORM_STATUS.essDocs_view;
        }
        if (userRole === USER_ROLE.issuingBank && !isAcceptedByIssuingBank) {
          // special case for issuing bank: don't show transfer options if it isn't accepted
          return ESS_DOCS_FORM_STATUS.essDocs_view;
        }
        if (
          canTransfer(formData, { flowName: draftFlow }) &&
          !isRevertEndorsementRequired(formData)
        ) {
          return ESS_DOCS_FORM_STATUS.essDocs_transfer;
        }
      }
      return ESS_DOCS_FORM_STATUS.essDocs_view;
  }
};

const EssDocsStatusToI18nKeyMap = status => {
  switch (status) {
    case ESS_DOCS_STATUS.ALL:
      return 'features.DP.EssDocs.EssDocsUtils.label.all';
    case ESS_DOCS_STATUS.ACTIVE:
      return 'features.DP.EssDocs.EssDocsUtils.label.active';
    case ESS_DOCS_STATUS.FILED:
      return 'features.DP.EssDocs.EssDocsUtils.label.filed';
    case ESS_DOCS_STATUS.AMENDMENT_CANCELLED:
      return 'features.DP.EssDocs.EssDocsUtils.label.amendmentCancelled';
    case ESS_DOCS_STATUS.AMENDMENT_ISSUED:
      return 'features.DP.EssDocs.EssDocsUtils.label.amendmentIssued';
    case ESS_DOCS_STATUS.AMENDMENT_REJECTED:
      return 'features.DP.EssDocs.EssDocsUtils.label.amendmentRejected';
    case ESS_DOCS_STATUS.AMENDMENT_REQUESTED:
      return 'features.DP.EssDocs.EssDocsUtils.label.amendmentRequested';
    case ESS_DOCS_STATUS.CONVERT_SENT:
      return 'features.DP.EssDocs.EssDocsUtils.label.convertSent';
    case ESS_DOCS_STATUS.CONVERTED:
      return 'features.DP.EssDocs.EssDocsUtils.label.converted';
    case ESS_DOCS_STATUS.CORRECTING_DOCUMENT:
      return 'features.DP.EssDocs.EssDocsUtils.label.correctingDocument';
    case ESS_DOCS_STATUS.DOCUMENTS_REJECTED:
      return 'features.DP.EssDocs.EssDocsUtils.label.documentsRejected';
    case ESS_DOCS_STATUS.DOCUMENTS_RETURNED:
      return 'features.DP.EssDocs.EssDocsUtils.label.documentsReturned';
    case ESS_DOCS_STATUS.ENDORSEMENT_DRAFTED:
      return 'features.DP.EssDocs.EssDocsUtils.label.endorsementDrafted';
    case ESS_DOCS_STATUS.ENDORSEMENT_SIGNED:
      return 'features.DP.EssDocs.EssDocsUtils.label.endorsementSigned';
    case ESS_DOCS_STATUS.ENDORSEMENT_SENT:
      return 'features.DP.EssDocs.EssDocsUtils.label.endorsementSent';
    case ESS_DOCS_STATUS.ENDORSEMENT_RETURNED:
      return 'features.DP.EssDocs.EssDocsUtils.label.endorsementReturned';
    case ESS_DOCS_STATUS.ENDORSEMENT_REQUESTED:
      return 'features.DP.EssDocs.EssDocsUtils.label.endorsementRequested';
    case ESS_DOCS_STATUS.PRODUCED:
      return 'features.DP.EssDocs.EssDocsUtils.label.produced';
    case ESS_DOCS_STATUS.TITLE_HELD:
      return 'features.DP.EssDocs.EssDocsUtils.label.titleHeld';
    case ESS_DOCS_STATUS.VOIDED:
      return 'features.DP.EssDocs.EssDocsUtils.label.voided';
    case ESS_DOCS_STATUS.VOID_REQUESTED:
      return 'features.DP.EssDocs.EssDocsUtils.label.voidRequested';
    case ESS_DOCS_STATUS.SEND_ORIGINAL:
    case ESS_DOCS_STATUS.SEND_PRESENT_ORIGINAL:
      return 'features.DP.EssDocs.EssDocsUtils.label.sendOriginal';
    case ESS_DOCS_STATUS.CONTOUR_DRAFTED:
      return 'features.DP.EssDocs.EssDocsUtils.label.drafted';
  }
};

/**
 * essDOCS version of hasDraftAction to handle approver can recall approval even though the draft should be executed.
 */
const hasDraftAction = (
  validatedBy,
  user = {
    scopedId: userService.scopedId,
    isMaker: userService.isMaker(),
    isChecker: userService.isChecker(),
    isApprover: userService.isApprover()
  }
) => {
  const approvers = get(validatedBy, 'approvers', []);

  if (
    draftHasSufficientEndorsement(validatedBy) &&
    approvers.includes(user.scopedId)
  ) {
    return true;
  }

  return DraftUtils.hasDraftAction(validatedBy, user);
};

/**
 * essDOCS version of getDraftStatusForUser to handle approver can recall approval even though the draft should be executed.
 * @param validatedBy
 * @param user (optional) use userService if not provided
 * @returns {string|unknown}
 */
const getDraftStatusForUser = (validatedBy, user) => {
  const draft = DraftUtils.getDraftStatus(validatedBy);
  const hasAction = hasDraftAction(validatedBy, user);

  if (hasAction) {
    return draft;
  } else {
    return DRAFT_STATUS.VIEW;
  }
};

const isEssDocsEnabledInSite = () =>
  definitionsPipe.definitions.documentSources.includes('ESSDOCS');

const EssDocsUtils = {
  getCustomerId,
  buildEssDocsFormData,
  getCurrentTransferTypeFromESet,
  initialFormData,
  canTransfer,
  isHolder,
  canEditEssDocs,
  validate,
  getInitialFormStatus,
  EssDocsStatusToI18nKeyMap,
  hasDraftAction,
  getDraftStatusForUser,
  isSurrendered,
  isEssDocsEnabledInSite
};

export default EssDocsUtils;
