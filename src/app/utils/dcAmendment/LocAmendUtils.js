import { isEmpty } from 'lodash';
import {
  AMENDMENT_STATUS,
  DC_AMENDMENT_ACCEPTANCE,
  DC_AMENDMENT_DRAFT_FLOW,
  DC_AMENDMENT_RESPONSE
} from '../../constant/DCAmendment';
import {
  USER_ROLE,
  USER_TYPE,
  USER_TYPE_AMENDMENT_ROLE
} from '../../../appv2/constant/User';
import { dcAmendmentDraftConfig } from '../../features/DCAmendment/Detail/dcAmendmentDraftConfig';
import { dcAmendmentFlowMap } from '../../features/DCAmendment/Detail/dcAmendmentFlowMap';
import { userService } from '../../services/user.service';
import { parseBooleanOrNullToValue } from '../common';
import DraftUtils from '../../../appv2/utils/DraftUtils';
import LcPropsUtils from '../../../appv2/utils/LcPropsUtils';
import { currentRoleFromLcParties } from 'src/appv2/utils/api/utils';
import { locAmendmentLastChangedParty } from 'src/appv2/utils/api/locAmendmentState';
import StateUtils from 'src/appv2/utils/StateUtils';

const getLinearId = locAmend => locAmend?._data?.linearId?.id ?? '';
const getAppLinearId = locAmend => locAmend?._data?.appLinId?.id ?? '';
const isAdvisoryFlowCompleted = locAmend =>
  locAmend?._data?.advisoryFlowCompleted === true;
const isIssued = locAmend =>
  locAmend?._data?.amendmentResponse?.issuingBank === true;
const isActive = locAmend =>
  locAmend?._data?.acceptanceStatus === DC_AMENDMENT_ACCEPTANCE.ACTIVE;
const isFreshDraftAmendment = locAmend =>
  !locAmend?._data || isEmpty(locAmend._data?.amendmentResponse);
const getNextResponseParty = locAmend =>
  isActive(locAmend) ? locAmend?._data?.nextResponseParty : null;
const getLastChangedParty = locAmend => locAmendmentLastChangedParty(locAmend);
const getLastChangedRole = locAmend =>
  getLastResponseUserRole(locAmend, getLastChangedParty(locAmend));
const getAcceptanceStatus = locAmend => locAmend?._data?.acceptanceStatus;

const backendRoleToUserRole = {
  APPLICANT: USER_ROLE.applicant,
  BENEFICIARY: USER_ROLE.beneficiary,
  ISSUER: USER_ROLE.issuingBank,
  PREV_CONFIRMING_BANK: USER_ROLE.prevConfirmingBank,
  CONFIRMING_BANK: USER_ROLE.confirmingBank,
  NOMINATED_BANK: USER_ROLE.availableWithBank,
  ADVISING_BANK: USER_ROLE.advisingBank
};
const getNextResponseRole = locAmend =>
  isActive(locAmend)
    ? backendRoleToUserRole[locAmend?._data?.nextResponseRole]
    : null;

const getRequester = locAmend => {
  const lcParties = locAmend?._data?.props?.parties;

  return LcPropsUtils.getPartyByRoleFromLcParties(
    locAmend?._data?.initiatedByApplicant
      ? USER_ROLE.applicant
      : USER_ROLE.beneficiary,
    lcParties
  );
};

const getUserRoles = (locAmend, identity) => {
  if (identity === locAmend?._data?.prevConfirmingBank) {
    return [USER_ROLE.prevConfirmingBank];
  } else {
    const parties = locAmend?._data?.props?.parties;
    return LcPropsUtils.getRolesByPartyFromLcParties(identity, parties);
  }
};

const getNextResponseUserRole = (locAmend, identity) => {
  const locAmendData = locAmend?._data;
  if (identity === locAmendData?.prevConfirmingBank) {
    return USER_ROLE.prevConfirmingBank;
  } else if (
    identity === locAmendData?.nextResponseParty &&
    locAmendData?.nextResponseRole?.toLowerCase() === USER_ROLE.applicant
  ) {
    return USER_ROLE.applicant;
  } else {
    const parties = locAmendData?.props?.parties;
    const amendmentResponses = locAmendData?.amendmentResponse;
    return LcPropsUtils.getNextResponseRoleFromLcParties(
      identity,
      parties,
      amendmentResponses
    );
  }
};

const getFirstAvailableRole = (locAmend, identity) => {
  const parties = locAmend?._data?.props?.parties;
  return LcPropsUtils.getRolesByPartyFromLcParties(identity, parties)?.[0];
};

const getLastResponseUserRole = (locAmend, identity) => {
  if (identity === locAmend?._data?.prevConfirmingBank) {
    return USER_ROLE.prevConfirmingBank;
  } else {
    const parties = locAmend?._data?.props?.parties;
    const amendmentResponses = locAmend?._data?.amendmentResponse;
    return LcPropsUtils.getLastResponseRoleFromLcParties(
      identity,
      parties,
      amendmentResponses
    );
  }
};

const getCurrentUserRole = locAmend => {
  const identity = userService.getIdentity();
  if (identity === locAmend?._data?.prevConfirmingBank) {
    return USER_ROLE.prevConfirmingBank;
  } else {
    const parties = locAmend?._data?.props?.parties;
    return currentRoleFromLcParties(identity, parties);
  }
};

const getPartyByRole = (locAmend, role) => {
  if (role === USER_ROLE.prevConfirmingBank) {
    return locAmend?._data?.prevConfirmingBank;
  } else {
    const parties = locAmend?._data?.props?.parties;

    return LcPropsUtils.getPartyByRoleFromLcParties(role, parties);
  }
};

const hasPartyAction = locAmend => {
  if (StateUtils.isStateTerminated(locAmend)) return false;

  // First draft.
  // DEVNOTE: DCAmendmentDetail manually initialise _data, so required more check to determine draft.
  if (
    !!locAmend?.drafts &&
    (!locAmend?._data || locAmend?._data?.nextResponseParty === undefined)
  ) {
    return true;
  }
  const isNextResponseIdentity =
    getNextResponseParty(locAmend) === userService.getIdentity();
  const userAvailableParties =
    userService.getUserType() === USER_TYPE.adviser
      ? USER_TYPE_AMENDMENT_ROLE
      : userService.getUserRoles();
  const isNextResponseParty = userAvailableParties.includes(
    getNextResponseRole(locAmend)
  );
  return isNextResponseIdentity && isNextResponseParty;
};

/**
 * Return responses for roles in DC_AMENDMENT_RESPONSE
 *
 * In case of applicant proposes -> issuing bank returns -> applicant edits -> beneficiary endorses
 * If isShowFirstInitiatorResponse is true, applicant=APPLIED_TO_ISSUING_BANK, beneficiary=ENDORSE, issuingBank=ISSUE_REJECTED,
 * it's for amendment overview because user is more interested in the initiator's first response.
 * If isShowFirstInitiatorResponse is false, applicant=EDIT_TO_BENEFICIARY, beneficiary=ENDORSE, issuingBank=ISSUE_REJECTED,
 * it's useful in audit log because we don't want to overwrite applicant response with APPLIED_TO_ISSUING_BANK
 *
 * @param locAmend
 * @param isShowInitiatorFirstResponse: optional, set true in amendment overview, false in audit log
 * @param includeDraft
 */
const getAmendmentResponses = (
  locAmend,
  isShowInitiatorFirstResponse = false,
  includeDraft = true
) => {
  const rawResponse = locAmend?._data?.amendmentResponse ?? {};
  const confirmed = locAmend?._data?.confirmed;
  const acceptanceStatus = locAmend?._data?.acceptanceStatus;
  const firstRecipientRoles = getUserRoles(
    locAmend,
    locAmend?._data?.responseChain?.[1]
  );
  const lastApplicantResponseChainIndex =
    locAmend?._data?.responseChain?.lastIndexOf(
      getPartyByRole(locAmend, USER_ROLE.applicant)
    ) ?? -1;
  const lastNextResponseRolesAfterApplicant =
    lastApplicantResponseChainIndex > -1 &&
    lastApplicantResponseChainIndex + 1 < locAmend?._data?.responseChain?.length
      ? getUserRoles(
          locAmend,
          locAmend?._data?.responseChain?.[lastApplicantResponseChainIndex + 1]
        )
      : getNextResponseRole(locAmend);
  const draftObj = getDraftObjFromAndOrDraft(locAmend);
  const result = {};

  // copy and format corporates' responses from backend
  switch (rawResponse.applicant) {
    case DC_AMENDMENT_RESPONSE.APPLIED:
      if (
        lastNextResponseRolesAfterApplicant?.includes(USER_ROLE.beneficiary)
      ) {
        result.applicant = DC_AMENDMENT_RESPONSE.APPLIED_TO_BENEFICIARY;
      } else {
        result.applicant = DC_AMENDMENT_RESPONSE.APPLIED_TO_ISSUING_BANK;
      }
      break;
    case DC_AMENDMENT_RESPONSE.EDIT:
      if (lastNextResponseRolesAfterApplicant.includes(USER_ROLE.beneficiary)) {
        result.applicant = DC_AMENDMENT_RESPONSE.EDIT_TO_BENEFICIARY;
      } else {
        result.applicant = DC_AMENDMENT_RESPONSE.EDIT_TO_ISSUING_BANK;
      }
      break;
    case DC_AMENDMENT_RESPONSE.ENDORSE:
      result.applicant = DC_AMENDMENT_RESPONSE.APPLIED_TO_ISSUING_BANK;
      break;
    case DC_AMENDMENT_RESPONSE.REJECT:
      result.applicant = DC_AMENDMENT_RESPONSE.REJECT;
  }

  result.beneficiary = rawResponse.beneficiary;

  // copy and format banks' responses from backend
  result.issuingBank = parseBooleanOrNullToValue(
    rawResponse.issuingBank,
    DC_AMENDMENT_RESPONSE.ISSUE_ACCEPTED,
    DC_AMENDMENT_RESPONSE.ISSUE_REJECTED
  );
  result.prevConfirmingBank = parseBooleanOrNullToValue(
    rawResponse.prevConfirmingBank,
    DC_AMENDMENT_RESPONSE.ADVISE_ACCEPTED,
    DC_AMENDMENT_RESPONSE.ADVISE_REJECTED
  );
  result.confirmingBank = parseBooleanOrNullToValue(
    rawResponse.confirmingBank,
    parseBooleanOrNullToValue(
      confirmed,
      DC_AMENDMENT_RESPONSE.CONFIRM_ACCEPTED,
      DC_AMENDMENT_RESPONSE.CONFIRM_REJECTED
    ),
    DC_AMENDMENT_RESPONSE.ADVISE_REJECTED
  );
  result.availableWithBank = parseBooleanOrNullToValue(
    rawResponse.nominatedBank,
    DC_AMENDMENT_RESPONSE.ADVISE_ACCEPTED,
    DC_AMENDMENT_RESPONSE.ADVISE_REJECTED
  );
  result.advisingBank = parseBooleanOrNullToValue(
    rawResponse.advisingBank,
    DC_AMENDMENT_RESPONSE.ADVISE_ACCEPTED,
    DC_AMENDMENT_RESPONSE.ADVISE_REJECTED
  );

  // draft cases
  if (draftObj.draftFlow && includeDraft) {
    switch (draftObj.draftFlow) {
      case DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_APPLICANT:
        result.beneficiary = DC_AMENDMENT_RESPONSE.APPLIED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_BENEFICIARY:
        result.applicant = DC_AMENDMENT_RESPONSE.APPLIED_TO_BENEFICIARY;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_ISSUING_BANK:
        result.applicant = DC_AMENDMENT_RESPONSE.APPLIED_TO_ISSUING_BANK;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY:
        result.applicant = DC_AMENDMENT_RESPONSE.EDIT_TO_BENEFICIARY;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK:
        result.applicant = DC_AMENDMENT_RESPONSE.EDIT_TO_ISSUING_BANK;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_SUBMIT_AMENDMENT:
        result.applicant = DC_AMENDMENT_RESPONSE.APPLIED_TO_ISSUING_BANK;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_REJECT_AMENDMENT_REJECT:
        result.applicant = DC_AMENDMENT_RESPONSE.REJECT;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_REJECT_AMENDMENT_DISCARD:
        result.applicant = DC_AMENDMENT_RESPONSE.DISCARDED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_ACCEPT:
        result.beneficiary = DC_AMENDMENT_RESPONSE.ENDORSE;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_REJECT:
        result.beneficiary = DC_AMENDMENT_RESPONSE.REJECT;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_DISCARD:
        result.beneficiary = DC_AMENDMENT_RESPONSE.DISCARDED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_EDIT:
        result.beneficiary = DC_AMENDMENT_RESPONSE.EDIT;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_ACCEPT_LOC_AMENDMENT:
        result.beneficiary = DC_AMENDMENT_RESPONSE.CONCLUSION_ACCEPTED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_REJECT_LOC_AMENDMENT:
        result.beneficiary = DC_AMENDMENT_RESPONSE.CONCLUSION_REJECTED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.ISSUER_ENDORSEMENT_RETURN:
        result.issuingBank = DC_AMENDMENT_RESPONSE.ISSUE_REJECTED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_ISSUING_BANK:
        result.issuingBank = DC_AMENDMENT_RESPONSE.ISSUE_ACCEPTED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_PREV_CONFIRMING_BANK:
        result.prevConfirmingBank = DC_AMENDMENT_RESPONSE.ADVISE_ACCEPTED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_CONFIRMING_BANK:
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK:
        result.confirmingBank = DC_AMENDMENT_RESPONSE.CONFIRM_ACCEPTED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_CONFIRMING_BANK:
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK:
        result.confirmingBank = DC_AMENDMENT_RESPONSE.CONFIRM_REJECTED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_AVAILABLE_WITH_BANK:
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK:
        result.availableWithBank = DC_AMENDMENT_RESPONSE.ADVISE_ACCEPTED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_ADVISING_BANK:
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_ADVISING_BANK:
        result.advisingBank = DC_AMENDMENT_RESPONSE.ADVISE_ACCEPTED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_PREV_CONFIRMING_BANK:
        result.prevConfirmingBank = DC_AMENDMENT_RESPONSE.ADVISE_REJECTED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_CONFIRMING_BANK:
        result.confirmingBank = DC_AMENDMENT_RESPONSE.ADVISE_REJECTED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_AVAILABLE_WITH_BANK:
        result.availableWithBank = DC_AMENDMENT_RESPONSE.ADVISE_REJECTED;
        break;
      case DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_ADVISING_BANK:
        result.advisingBank = DC_AMENDMENT_RESPONSE.ADVISE_REJECTED;
        break;
    }
  }

  // handle end states
  switch (acceptanceStatus) {
    case DC_AMENDMENT_ACCEPTANCE.ACCEPTED:
      result.beneficiary = DC_AMENDMENT_RESPONSE.CONCLUSION_ACCEPTED;
      break;
    case DC_AMENDMENT_ACCEPTANCE.REJECTED:
      result.beneficiary = DC_AMENDMENT_RESPONSE.CONCLUSION_REJECTED;
      break;
    case DC_AMENDMENT_ACCEPTANCE.DISCARDED: {
      const lastResponseRole = getLastChangedRole(locAmend);
      if (lastResponseRole === USER_ROLE.applicant) {
        result.applicant = DC_AMENDMENT_RESPONSE.DISCARDED;
      } else if (lastResponseRole === USER_ROLE.beneficiary) {
        result.beneficiary = DC_AMENDMENT_RESPONSE.DISCARDED;
      }
    }
  }

  if (isShowInitiatorFirstResponse && firstRecipientRoles.length) {
    // overwrite applicant, beneficiary responses with first response
    if (firstRecipientRoles.includes(USER_ROLE.applicant)) {
      result.beneficiary = DC_AMENDMENT_RESPONSE.APPLIED;
    } else if (firstRecipientRoles.includes(USER_ROLE.beneficiary)) {
      result.applicant = DC_AMENDMENT_RESPONSE.APPLIED_TO_BENEFICIARY;
    } else if (firstRecipientRoles.includes(USER_ROLE.issuingBank)) {
      result.applicant = DC_AMENDMENT_RESPONSE.APPLIED_TO_ISSUING_BANK;
    }
  }

  return result;
};

const getResponseByRole = (locAmend, role, includeDraft = true) => {
  if (!locAmend) {
    return null;
  }

  const responses = getAmendmentResponses(locAmend, false, includeDraft);
  return responses[role];
};

const getResponseByIdentity = (locAmend, identity, includeDraft = true) => {
  const role =
    getLastResponseUserRole(locAmend, identity) ??
    getFirstAvailableRole(locAmend, identity);
  return getResponseByRole(locAmend, role, includeDraft);
};

const getResponseByUser = (locAmend, includeDraft = true) => {
  const role = getCurrentUserRole(locAmend);
  return getResponseByRole(locAmend, role, includeDraft);
};

const listPartiesResponses = (
  locAmend,
  includeSelfResponse = true,
  addAcceptanceStatus = true,
  includeDraft = true
) => {
  if (!locAmend) {
    return [];
  }

  const responses = getAmendmentResponses(locAmend, true, includeDraft);
  const currentIdentity = userService.getIdentity();
  const isInitiatedByApplicant = locAmend?._data?.initiatedByApplicant;
  const acceptanceStatus = getAcceptanceStatus(locAmend);
  const firstTwoIdentities = isInitiatedByApplicant
    ? [USER_ROLE.applicant]
    : [USER_ROLE.beneficiary, USER_ROLE.applicant];

  const result = [
    ...firstTwoIdentities,
    USER_ROLE.issuingBank,
    USER_ROLE.prevConfirmingBank,
    USER_ROLE.confirmingBank,
    USER_ROLE.availableWithBank,
    USER_ROLE.advisingBank
  ]
    .map(role => [getPartyByRole(locAmend, role), responses[role]])
    .filter(
      ([identity, response]) =>
        response &&
        ![
          DC_AMENDMENT_RESPONSE.ENDORSE,
          DC_AMENDMENT_RESPONSE.EDIT,
          DC_AMENDMENT_RESPONSE.EDIT_TO_BENEFICIARY
        ].includes(response)
    );

  if (addAcceptanceStatus) {
    switch (acceptanceStatus) {
      case DC_AMENDMENT_ACCEPTANCE.ACCEPTED:
        result.push([
          getPartyByRole(locAmend, USER_ROLE.beneficiary),
          DC_AMENDMENT_RESPONSE.CONCLUSION_ACCEPTED
        ]);
        break;
      case DC_AMENDMENT_ACCEPTANCE.REJECTED:
        result.push([
          getPartyByRole(locAmend, USER_ROLE.beneficiary),
          DC_AMENDMENT_RESPONSE.CONCLUSION_REJECTED
        ]);
        break;
    }
  }

  return result.filter(
    ([identity]) => includeSelfResponse || identity !== currentIdentity
  );
};

const getAmendmentStatus = locAmend => {
  if (!locAmend) {
    return null;
  }
  const acceptanceStatus = locAmend?._data?.acceptanceStatus;
  if (acceptanceStatus && acceptanceStatus !== DC_AMENDMENT_ACCEPTANCE.ACTIVE) {
    switch (acceptanceStatus) {
      case DC_AMENDMENT_ACCEPTANCE.ACCEPTED:
        return AMENDMENT_STATUS.ACCEPTED.key;
      case DC_AMENDMENT_ACCEPTANCE.REJECTED:
        return AMENDMENT_STATUS.REJECTED.key;
      case DC_AMENDMENT_ACCEPTANCE.DISCARDED:
        return AMENDMENT_STATUS.DISCARDED.key;
      case DC_AMENDMENT_ACCEPTANCE.ISSUED_OFF_CONTOUR:
        return AMENDMENT_STATUS.ISSUED_OFF_CONTOUR.key;
    }
  }

  if (locAmend?._data) {
    const nextResponseRole = getNextResponseRole(locAmend);
    const advisoryFlowCompleted = isAdvisoryFlowCompleted(locAmend);

    switch (nextResponseRole) {
      case USER_ROLE.applicant: {
        const lastChangedByRole = getLastChangedRole(locAmend);
        if (lastChangedByRole === USER_ROLE.beneficiary) {
          const beneficiaryResponse = getResponseByRole(
            locAmend,
            USER_ROLE.beneficiary
          );
          switch (beneficiaryResponse) {
            case DC_AMENDMENT_RESPONSE.APPLIED:
              return AMENDMENT_STATUS.NEGOTIATION_APPLICANT_APPLIED.key;
            case DC_AMENDMENT_RESPONSE.ENDORSE:
              return AMENDMENT_STATUS.NEGOTIATION_APPLICANT_ENDORSE.key;
            case DC_AMENDMENT_RESPONSE.EDIT:
              return AMENDMENT_STATUS.NEGOTIATION_APPLICANT_EDIT.key;
            case DC_AMENDMENT_RESPONSE.REJECT:
              return AMENDMENT_STATUS.NEGOTIATION_APPLICANT_REJECT.key;
          }
        } else if (lastChangedByRole === USER_ROLE.issuingBank) {
          return AMENDMENT_STATUS.NEGOTIATION_APPLICANT_RETURNED.key;
        }
        return AMENDMENT_STATUS.NEGOTIATION_APPLICANT.key;
      }
      case USER_ROLE.beneficiary:
        if (advisoryFlowCompleted) {
          return AMENDMENT_STATUS.CONCLUSION.key;
        } else {
          const applicantResponse = getResponseByRole(
            locAmend,
            USER_ROLE.applicant
          );
          switch (applicantResponse) {
            case DC_AMENDMENT_RESPONSE.APPLIED_TO_BENEFICIARY:
              return AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_APPLIED.key;
            case DC_AMENDMENT_RESPONSE.ENDORSE:
              // unlikely to have ENDORSE from applicant but sent to beneficiary
              return AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_ENDORSE.key;
            case DC_AMENDMENT_RESPONSE.EDIT_TO_BENEFICIARY:
              return AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_EDIT.key;
            case DC_AMENDMENT_RESPONSE.REJECT:
              return AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_REJECT.key;
          }
          break;
        }
      case USER_ROLE.issuingBank:
        return AMENDMENT_STATUS.ENDORSEMENT_ISSUING_BANK.key;
      case USER_ROLE.prevConfirmingBank:
        return AMENDMENT_STATUS.ENDORSEMENT_PREV_CONFIRMING_BANK.key;
      case USER_ROLE.confirmingBank:
        return AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK.key;
      case USER_ROLE.availableWithBank:
        return AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK.key;
      case USER_ROLE.advisingBank:
        return AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK.key;
    }
  }

  // amendment creation, pending review by checker, approver
  const userRole = getCurrentUserRole(locAmend);
  if (userRole === USER_ROLE.applicant) {
    return AMENDMENT_STATUS.PROPOSAL_APPLICANT.key;
  } else if (userRole === USER_ROLE.beneficiary) {
    return AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.key;
  } else {
    return AMENDMENT_STATUS.PROPOSAL.key;
  }
};

const amendmentStatusToFormName = {
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT.key]:
    AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName,
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_APPLIED.key]:
    AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName,
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_ENDORSE.key]:
    AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName,
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_EDIT.key]:
    AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName,
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_REJECT.key]:
    AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName,
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_RETURNED.key]:
    AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName,
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_APPLIED.key]:
    AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY.formName,
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_ENDORSE.key]:
    AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY.formName,
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_EDIT.key]:
    AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY.formName,
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_REJECT.key]:
    AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY.formName,
  [AMENDMENT_STATUS.ENDORSEMENT_ISSUING_BANK.key]:
    AMENDMENT_STATUS.ENDORSEMENT_ISSUING_BANK.formName,
  [AMENDMENT_STATUS.ENDORSEMENT_PREV_CONFIRMING_BANK.key]:
    AMENDMENT_STATUS.ENDORSEMENT_PREV_CONFIRMING_BANK.formName,
  [AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK.key]:
    AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK.formName,
  [AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK.key]:
    AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK.formName,
  [AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK.key]:
    AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK.formName,
  [AMENDMENT_STATUS.CONCLUSION.key]: AMENDMENT_STATUS.CONCLUSION.formName,
  [AMENDMENT_STATUS.PROPOSAL_APPLICANT.key]:
    AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName,
  [AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.key]:
    AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName,
  [AMENDMENT_STATUS.ACCEPTED.key]: AMENDMENT_STATUS.VIEW.formName,
  [AMENDMENT_STATUS.REJECTED.key]: AMENDMENT_STATUS.VIEW.formName,
  [AMENDMENT_STATUS.DISCARDED.key]: AMENDMENT_STATUS.VIEW.formName
};

const convertAmendmentStatusToFormName = amendmentStatus =>
  amendmentStatusToFormName[amendmentStatus];

const getFormStatus = (formName, draftObj, isPreview = false) => {
  if (isPreview) {
    return AMENDMENT_STATUS.VIEW.formName;
  }

  if (draftObj && draftObj.draftFlow) {
    if (formName === AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName) {
      return dcAmendmentDraftConfig[draftObj.draftFlow].useFormStatus;
    }
    if (draftObj.nextBusinessAction !== 'CREATE') {
      return AMENDMENT_STATUS.VIEW.formName;
    }
  }
  return formName;
};

const getFooterStatus = (formName, draftObj) =>
  draftObj &&
  draftObj.status &&
  formName !== AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName
    ? draftObj.status
    : formName;

const getDraftObjFromAndOrDraft = andOrDraft => {
  const tmpDraftObj = DraftUtils.getDraftObjFromAndOrDraft(andOrDraft);
  // History state with draft, required next response from data to indicate draft response party.
  const role = getNextResponseUserRole(
    andOrDraft,
    andOrDraft?._data?.nextResponseParty
  );
  const isInitiatedByApplicant = andOrDraft?._data?.initiatedByApplicant;

  switch (tmpDraftObj.draftFlow) {
    case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_REJECT_AMENDMENT:
      if (isInitiatedByApplicant) {
        tmpDraftObj.draftFlow =
          DC_AMENDMENT_DRAFT_FLOW.APPLICANT_REJECT_AMENDMENT_DISCARD;
      } else {
        tmpDraftObj.draftFlow =
          DC_AMENDMENT_DRAFT_FLOW.APPLICANT_REJECT_AMENDMENT_REJECT;
      }
      break;
    case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION: {
      const actionProps = andOrDraft?.drafts?.[0]?._data?.props;
      if (actionProps === 'ACCEPT') {
        tmpDraftObj.draftFlow =
          DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_ACCEPT;
      } else if (actionProps === 'REJECT') {
        if (isInitiatedByApplicant) {
          tmpDraftObj.draftFlow =
            DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_REJECT;
        } else {
          tmpDraftObj.draftFlow =
            DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_DISCARD;
        }
        break;
      }
      break;
    }
    case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE:
      if (tmpDraftObj.args.lcReference) {
        switch (role) {
          case USER_ROLE.confirmingBank:
            if (tmpDraftObj.args.withConfirmation) {
              tmpDraftObj.draftFlow =
                DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK;
            } else {
              tmpDraftObj.draftFlow =
                DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK;
            }
            break;
          case USER_ROLE.availableWithBank:
            tmpDraftObj.draftFlow =
              DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK;
            break;
          case USER_ROLE.advisingBank:
            tmpDraftObj.draftFlow =
              DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_ADVISING_BANK;
            break;
        }
      } else {
        switch (role) {
          case USER_ROLE.issuingBank:
            tmpDraftObj.draftFlow =
              DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_ISSUING_BANK;
            break;
          case USER_ROLE.prevConfirmingBank:
            tmpDraftObj.draftFlow =
              DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_PREV_CONFIRMING_BANK;
            break;
          case USER_ROLE.confirmingBank:
            if (tmpDraftObj.args.withConfirmation) {
              tmpDraftObj.draftFlow =
                DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_CONFIRMING_BANK;
            } else {
              tmpDraftObj.draftFlow =
                DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_CONFIRMING_BANK;
            }
            break;
          case USER_ROLE.availableWithBank:
            tmpDraftObj.draftFlow =
              DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_AVAILABLE_WITH_BANK;
            break;
          case USER_ROLE.advisingBank:
            tmpDraftObj.draftFlow =
              DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_ADVISING_BANK;
            break;
        }
      }
      break;
    case DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT:
      switch (role) {
        case USER_ROLE.prevConfirmingBank:
          tmpDraftObj.draftFlow =
            DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_PREV_CONFIRMING_BANK;
          break;
        case USER_ROLE.confirmingBank:
          tmpDraftObj.draftFlow =
            DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_CONFIRMING_BANK;
          break;
        case USER_ROLE.availableWithBank:
          tmpDraftObj.draftFlow =
            DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_AVAILABLE_WITH_BANK;
          break;
        case USER_ROLE.advisingBank:
          tmpDraftObj.draftFlow =
            DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_ADVISING_BANK;
          break;
      }
      break;
  }
  return tmpDraftObj;
};

const convertLocAmendMapToList = locAmendMap => {
  if (locAmendMap) {
    return [
      ...locAmendMap.accepted,
      ...locAmendMap.rejected,
      ...locAmendMap.active,
      ...locAmendMap.discarded
    ]
      .filter(it => it._type === 'LOCAmendmentState')
      .sort((a, b) => a._data?.proposalDate - b._data?.proposalDate);
  } else {
    return [];
  }
};

const shouldShowDraftEditForm = draftFlow =>
  [
    DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_APPLICANT,
    DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_BENEFICIARY,
    DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_ISSUING_BANK,
    DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY,
    DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK,
    DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_EDIT,
    DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK,
    DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK,
    DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK,
    DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_ADVISING_BANK
  ].includes(draftFlow);

const shouldShowConfirmingBankEndorsementForm = locAmend => {
  const newBank = LcPropsUtils.getPartyByRoleFromLcParties(
    USER_ROLE.confirmingBank,
    locAmend?._data?.props?.parties
  );
  const oldBank = LcPropsUtils.getPartyByRoleFromLcParties(
    USER_ROLE.confirmingBank,
    locAmend?._data?.originalProps?.parties
  );
  const oldConfirmedLCRef = locAmend?._data?.originalProps?.confirmedLCRef;

  return newBank !== oldBank || oldConfirmedLCRef === null;
};

const shouldShowAvailableWithBankEndorsementForm = locAmend => {
  const newBank = LcPropsUtils.getPartyByRoleFromLcParties(
    USER_ROLE.availableWithBank,
    locAmend?._data?.props?.parties
  );
  const oldBank = LcPropsUtils.getPartyByRoleFromLcParties(
    USER_ROLE.availableWithBank,
    locAmend?._data?.originalProps?.parties
  );
  const oldAvailableWithLCRef =
    locAmend?._data?.originalProps?.availableWithLCRef;

  return newBank !== oldBank || oldAvailableWithLCRef === null;
};

const shouldShowAdvisingBankEndorsementForm = locAmend => {
  const newBank = LcPropsUtils.getPartyByRoleFromLcParties(
    USER_ROLE.advisingBank,
    locAmend?._data?.props?.parties
  );
  const oldBank = LcPropsUtils.getPartyByRoleFromLcParties(
    USER_ROLE.advisingBank,
    locAmend?._data?.originalProps?.parties
  );
  const oldAdvisedLCRef = locAmend?._data?.originalProps?.advisedLCRef;

  return newBank !== oldBank || oldAdvisedLCRef === null;
};

const getActionsAvailable = (locAmend, status, role, isMaker) => {
  const flow = dcAmendmentFlowMap[status];
  if (hasPartyAction(locAmend)) {
    if (
      flow &&
      flow.roleHasActions &&
      flow.roleHasActions === role &&
      isMaker
    ) {
      return (
        flow?.actions?.filter(filterAmendmentActionsByConditions(locAmend)) ??
        []
      );
    } else if (flow && !flow.roleHasActions && flow.actions) {
      return flow?.actions?.filter(filterAmendmentActionsByConditions) ?? [];
    }
  }
  return [];
};

const filterAmendmentActionsByConditions = locAmend => action => {
  if (!action.conditions) {
    return true;
  }

  const { amendmentInitiatedBy, lastChangedBy } = action.conditions;

  const isInitiatedByApplicant = locAmend?._data?.initiatedByApplicant;
  if (amendmentInitiatedBy === USER_ROLE.applicant && !isInitiatedByApplicant) {
    return false;
  }
  if (
    amendmentInitiatedBy === USER_ROLE.beneficiary &&
    isInitiatedByApplicant
  ) {
    return false;
  }
  if (lastChangedBy && lastChangedBy !== getLastChangedRole(locAmend)) {
    return false;
  }
  return true;
};

const massageLocAmendMap = originalProps => locAmendMap => ({
  ...locAmendMap,
  active: locAmendMap.active.map(it => {
    if (!it._data && Array.isArray(it.drafts) && it.drafts.length > 0) {
      const draft = it.drafts[0];
      return {
        ...it,
        _data: {
          acceptanceStatus: DC_AMENDMENT_ACCEPTANCE.ACTIVE,
          appLinId: draft._data?.appLinId,
          linearId: draft._data?.amendmentId,
          originalProps: originalProps,
          props: draft.action.args.props,
          initiatedByApplicant: LcPropsUtils.getRolesByPartyFromLcParties(
            userService.getIdentity(),
            originalProps?.parties
          ).includes(USER_ROLE.applicant),
          amendmentResponse: {},
          proposalDate: Date.now()
        }
      };
    } else {
      return it;
    }
  })
});

const getAmendmentName = locAmend => {
  if (LocAmendUtils.isIssued(locAmend)) {
    return 'common.label.amendmentWithIndex';
  } else if (
    !LocAmendUtils.isIssued(locAmend) &&
    !isEmpty(locAmend?._data?.amendmentResponse)
  ) {
    return 'common.label.draftTextWithIndex';
  } else {
    return 'common.label.draft';
  }
};

const hasBeenInRole = (party, predicateRole) => locAmendList =>
  locAmendList.some(
    locAmend =>
      LcPropsUtils.getRolesByPartyFromLcParties(
        party,
        locAmend._data?.props.parties
      ).includes(predicateRole) ||
      LcPropsUtils.getRolesByPartyFromLcParties(
        party,
        locAmend._data?.originalProps.parties
      ).includes(predicateRole)
  );

const amendmentStatusToI18nKeyMap = response => {
  switch (response) {
    case DC_AMENDMENT_RESPONSE.APPLIED:
      return 'common.label.sentToApplicant';
    case DC_AMENDMENT_RESPONSE.APPLIED_TO_BENEFICIARY:
      return 'common.label.sentToBeneficiary';
    case DC_AMENDMENT_RESPONSE.APPLIED_TO_ISSUING_BANK:
      return 'common.label.submittedToIssuingBank';
    case DC_AMENDMENT_RESPONSE.ENDORSE:
      return 'common.label.endorsed';
    case DC_AMENDMENT_RESPONSE.EDIT:
      return 'common.label.editedAndReturned';
    case DC_AMENDMENT_RESPONSE.EDIT_TO_BENEFICIARY:
      return 'common.label.editedAndSentToBeneficiary';
    case DC_AMENDMENT_RESPONSE.EDIT_TO_ISSUING_BANK:
      return 'common.label.editedAndSubmittedToIssuingBank';
    case DC_AMENDMENT_RESPONSE.ADVISE_REJECTED:
    case DC_AMENDMENT_RESPONSE.CONCLUSION_REJECTED:
      return 'common.label.rejected';
    case DC_AMENDMENT_RESPONSE.ISSUE_ACCEPTED:
      return 'common.label.issued';
    case DC_AMENDMENT_RESPONSE.REJECT:
    case DC_AMENDMENT_RESPONSE.ISSUE_REJECTED:
      return 'common.label.returned';
    case DC_AMENDMENT_RESPONSE.ADVISE_ACCEPTED:
      return 'common.label.advised';
    case DC_AMENDMENT_RESPONSE.CONFIRM_ACCEPTED:
      return 'common.label.advisedWithConfirmation';
    case DC_AMENDMENT_RESPONSE.CONFIRM_REJECTED:
      return 'common.label.advisedWithoutConfirmation';
    case DC_AMENDMENT_RESPONSE.CONCLUSION_ACCEPTED:
      return 'common.label.accepted';
    case DC_AMENDMENT_RESPONSE.DISCARDED:
      return 'common.label.discarded';
  }
};

const amendmentResponseListToI18nKeyMap = response => {
  switch (response) {
    case DC_AMENDMENT_RESPONSE.APPLIED:
    case DC_AMENDMENT_RESPONSE.APPLIED_TO_BENEFICIARY:
      return 'common.label.requested';
    case DC_AMENDMENT_RESPONSE.APPLIED_TO_ISSUING_BANK:
    case DC_AMENDMENT_RESPONSE.EDIT_TO_ISSUING_BANK:
      return 'common.label.submitted';
    case DC_AMENDMENT_RESPONSE.REJECT:
    case DC_AMENDMENT_RESPONSE.ADVISE_REJECTED:
    case DC_AMENDMENT_RESPONSE.CONCLUSION_REJECTED:
      return 'common.label.rejected';
    case DC_AMENDMENT_RESPONSE.ISSUE_ACCEPTED:
      return 'common.label.issued';
    case DC_AMENDMENT_RESPONSE.ISSUE_REJECTED:
      return 'common.label.returned';
    case DC_AMENDMENT_RESPONSE.ADVISE_ACCEPTED:
      return 'common.label.advised';
    case DC_AMENDMENT_RESPONSE.CONFIRM_ACCEPTED:
      return 'common.label.advisedWithConfirmation';
    case DC_AMENDMENT_RESPONSE.CONFIRM_REJECTED:
      return 'common.label.advisedWithoutConfirmation';
    case DC_AMENDMENT_RESPONSE.CONCLUSION_ACCEPTED:
      return 'common.label.accepted';
    case DC_AMENDMENT_RESPONSE.DISCARDED:
      return 'common.label.discarded';
  }
};

const LocAmendUtils = {
  convertLocAmendMapToList,
  convertAmendmentStatusToFormName,

  isAdvisoryFlowCompleted,
  isActive,
  isFreshDraftAmendment,
  isIssued,

  getNextResponseParty,
  getNextResponseRole,
  getLastChangedParty,
  getLastChangedRole,

  getAmendmentStatus,
  getLinearId,
  getAppLinearId,
  getCurrentUserRole,
  getNextResponseUserRole,
  getPartyByRole,
  getRequester,
  getAmendmentResponses,
  getResponseByRole,
  getResponseByIdentity,
  getResponseByUser,
  getDraftObjFromAndOrDraft,
  getFormStatus,
  getFooterStatus,
  getActionsAvailable,
  getAmendmentName,
  getAcceptanceStatus,

  hasPartyAction,
  hasBeenInRole,
  listPartiesResponses,
  massageLocAmendMap,

  shouldShowDraftEditForm,
  shouldShowConfirmingBankEndorsementForm,
  shouldShowAvailableWithBankEndorsementForm,
  shouldShowAdvisingBankEndorsementForm,

  amendmentStatusToI18nKeyMap,
  amendmentResponseListToI18nKeyMap
};

export default LocAmendUtils;
