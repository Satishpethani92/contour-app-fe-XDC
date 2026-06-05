import { locAppStateLastChangedIdentity } from 'src/appv2/utils/api/locApplicationState';
import { DC_ISSUANCE_RESPONSE, LC_STATUS } from '../constant/DCApplication';
import { USER_ROLE, UserRoleType } from '../constant/User';
import { userService } from '../../app/services';

import { parseBooleanOrNullToValue } from '../../app/utils/common';
import LcPropsUtils from './LcPropsUtils';
import {
  DataWrapper,
  LOCApplicationState,
  LOCState,
  Parties,
  Values
} from 'src/types';
import {
  IssuanceResponsesType,
  LCResponseType,
  LCStatusType,
  NextResponseDto
} from './LcStatusType';

/**
 * Queries to lcResponse are included in LcStatusUtils to help user to know:
 * 1. Current LcStatus
 * 2. next response role
 * 3. next response identity
 * 4. next actions can be taken
 * in LC issuance flow.
 */
const buildNextResponseDto = (
  isCompleted: boolean,
  isIssued: boolean,
  roles: UserRoleType[],
  identities: Values<Parties>[]
): NextResponseDto => ({
  isCompleted,
  isIssued,
  roles,
  identities
});

const buildNextResponseDtoForIssued = (lcParties: Parties): NextResponseDto =>
  buildNextResponseDto(
    true,
    true,
    [USER_ROLE.applicant, USER_ROLE.beneficiary],
    [lcParties.applicant, lcParties.beneficiary]
  );

const getNextResponse = (
  locApp?: DataWrapper<LOCApplicationState>,
  loc?: LOCState | null
): NextResponseDto => {
  const lcResponse = locApp?._data?.lcResponse;
  const lcParties: Parties | undefined = locApp?._data?.props.parties;
  const nextPartyToRespond = locApp?._data?.nextPartyToRespond;
  let nextRoleToRespond = LcPropsUtils.getNextResponseRoleFromLcParties(
    nextPartyToRespond,
    lcParties,
    lcResponse
  );
  // DEVNOTE: Reject case.
  // lcResponse has been flagged, next response will return null,
  // so we get identity last responded party.
  if (nextPartyToRespond && !nextRoleToRespond) {
    nextRoleToRespond = LcPropsUtils.getLastResponseRoleFromLcParties(
      nextPartyToRespond,
      lcParties,
      lcResponse
    );
  }

  if (!lcResponse || !lcParties || lcResponse.cancelled) {
    return buildNextResponseDto(false, false, [], []);
  }

  if (nextRoleToRespond) {
    return buildNextResponseDto(
      false,
      lcResponse.issuer === true,
      [nextRoleToRespond],
      [nextPartyToRespond as Values<Parties>]
    );
  } else {
    if (
      loc &&
      loc.confirmation === false &&
      loc.confirmationRequested === true
    ) {
      return buildNextResponseDto(
        false,
        true,
        [USER_ROLE.confirmingBank],
        [lcParties.confirmingBank]
      );
    } else {
      return buildNextResponseDtoForIssued(lcParties);
    }
  }
};

const hasPartyAction = (nextResponse?: NextResponseDto): boolean => {
  const isNextResponseIdentity = (nextResponse?.identities ?? []).includes(
    userService.getIdentity()
  );
  const userAvailableParties = userService.getUserRoles();
  const isNextResponseParty = (nextResponse?.roles ?? []).some(party =>
    userAvailableParties.includes(party)
  );
  return isNextResponseIdentity && isNextResponseParty;
};

/**
 * Return issuance status from lcResponse flag group and parties
 * @param locApp
 * @param loc
 */
const getIssuanceStatus = (
  locApp?: DataWrapper<LOCApplicationState>,
  loc?: LOCState | null
): LCStatusType | undefined => {
  const lcResponse = locApp?._data?.lcResponse;
  const { roles, isCompleted, isIssued } = getNextResponse(locApp, loc);
  const firstResponseRole = roles[0];

  if (!lcResponse && locApp?.drafts) {
    // lcoApp with drafts but without lcResponse, it's a fresh draft
    return LC_STATUS.issuance_inDraft;
  }

  if (lcResponse?.cancelled) {
    return LC_STATUS.issuance_cancelled;
  }

  if (!lcResponse) {
    throw new Error('lcResponse is null');
  }

  if (isCompleted) {
    // Issuance ended
    // order of conditions matters, don't move them

    if (lcResponse.confirmingParty === false) {
      return LC_STATUS.issuance_rejectedByConfirmingBank;
    }
    if (lcResponse.availableWithBank === false) {
      return LC_STATUS.issuance_rejectedByAvailableWithBank;
    }
    if (lcResponse.advisingBank === true) {
      return LC_STATUS.issuance_advisedByAdvisingBank;
    }
    if (lcResponse.advisingBank === false) {
      return LC_STATUS.issuance_rejectedByAdvisingBank;
    }
  } else if (isIssued) {
    // Advising phase
    switch (firstResponseRole) {
      case USER_ROLE.confirmingBank:
        if (
          loc &&
          loc.confirmation === false &&
          loc.confirmationRequested === true
        ) {
          return LC_STATUS.issuance_confirmationRequested;
        }
        return LC_STATUS.issuance_submittedToConfirmingBank;
      case USER_ROLE.availableWithBank:
        return LC_STATUS.issuance_submittedToAvailableWithBank;
      case USER_ROLE.advisingBank:
        return LC_STATUS.issuance_submittedToAdvisingBank;
    }
  } else {
    // Negotiation phase
    switch (firstResponseRole) {
      case USER_ROLE.applicant:
        // exception case: issuing bank reject DC submitted by applicant directly (currently AA. -> AAR)
        // theoretically should be AA. -> .AR
        // but in order to avoid mixing up with beneficiary endorse DC rejected by issuing bank before (A.R -> .AR)
        // allow this exceptional case
        if (
          lcResponse.applicant === true &&
          lcResponse.beneficiary === DC_ISSUANCE_RESPONSE.ENDORSE &&
          lcResponse.issuer === false
        ) {
          return LC_STATUS.issuance_rejectedByIssuingBank;
        }

        if (lcResponse.beneficiary === DC_ISSUANCE_RESPONSE.ENDORSE) {
          return LC_STATUS.issuance_endorsedByBeneficiary;
        }
        if (lcResponse.beneficiary === DC_ISSUANCE_RESPONSE.EDIT) {
          return LC_STATUS.issuance_updatedByBeneficiary;
        }
        if (lcResponse.beneficiary === DC_ISSUANCE_RESPONSE.REJECT) {
          return LC_STATUS.issuance_rejectedByBeneficiary;
        }
        break;
      case USER_ROLE.beneficiary:
        return LC_STATUS.issuance_submittedToBeneficiary;
      case USER_ROLE.issuingBank:
        return LC_STATUS.issuance_submittedToIssuingBank;
    }
  }
};

const getIssuanceResponses = (
  locApp: DataWrapper<LOCApplicationState>,
  loc: LOCState
): IssuanceResponsesType => {
  const lcResponse = locApp?._data?.lcResponse;
  const confirmation = loc?.confirmation ?? locApp?._data?.confirmed;
  const result: IssuanceResponsesType = {};

  if (lcResponse?.applicant === true) {
    const parties = locApp?._data?.props?.parties;
    const nextResponseRoleAfterApplicant =
      locAppStateLastChangedIdentity(locApp) ===
      LcPropsUtils.getPartyByRoleFromLcParties(USER_ROLE.applicant, parties)
        ? LcPropsUtils.getNextResponseRoleFromLcParties(
            locApp?._data?.nextPartyToRespond,
            parties
          )
        : null;

    switch (nextResponseRoleAfterApplicant) {
      case USER_ROLE.beneficiary:
        result.applicant = DC_ISSUANCE_RESPONSE.APPLIED_TO_BENEFICIARY;
        break;
      case USER_ROLE.issuingBank:
        result.applicant = DC_ISSUANCE_RESPONSE.APPLIED_TO_ISSUING_BANK;
        break;
      default:
        result.applicant = DC_ISSUANCE_RESPONSE.SUBMITTED;
    }
  } else if (lcResponse?.applicant === false) {
    result.applicant = DC_ISSUANCE_RESPONSE.REJECT;
  }

  result.beneficiary = lcResponse?.beneficiary;
  result.issuingBank = parseBooleanOrNullToValue(
    lcResponse?.issuer,
    DC_ISSUANCE_RESPONSE.ISSUE_ACCEPTED,
    DC_ISSUANCE_RESPONSE.ISSUE_REJECTED
  );
  result.confirmingBank = parseBooleanOrNullToValue(
    lcResponse?.confirmingParty,
    parseBooleanOrNullToValue(
      confirmation,
      DC_ISSUANCE_RESPONSE.CONFIRM_ACCEPTED,
      DC_ISSUANCE_RESPONSE.CONFIRM_REJECTED
    ),
    DC_ISSUANCE_RESPONSE.ADVISE_REJECTED
  );
  result.availableWithBank = parseBooleanOrNullToValue(
    lcResponse?.availableWithBank,
    DC_ISSUANCE_RESPONSE.ADVISE_ACCEPTED,
    DC_ISSUANCE_RESPONSE.ADVISE_REJECTED
  );
  result.advisingBank = parseBooleanOrNullToValue(
    lcResponse?.advisingBank,
    DC_ISSUANCE_RESPONSE.ADVISE_ACCEPTED,
    DC_ISSUANCE_RESPONSE.ADVISE_REJECTED
  );

  if (confirmation === false && loc?.confirmationRequested === true) {
    result.beneficiary = DC_ISSUANCE_RESPONSE.CONFIRMATION_REQUESTED;
  }

  if (lcResponse?.cancelled) {
    const userRoles = LcPropsUtils.getRolesByPartyFromLcParties(
      locAppStateLastChangedIdentity(locApp),
      locApp?._data?.props?.parties
    );
    const cancelledByRole = [
      USER_ROLE.applicant,
      USER_ROLE.beneficiary,
      USER_ROLE.issuingBank
    ].find(role => userRoles.includes(role));
    if (
      cancelledByRole === USER_ROLE.applicant ||
      cancelledByRole === USER_ROLE.beneficiary
    ) {
      result[cancelledByRole] = DC_ISSUANCE_RESPONSE.DISCARDED;
    } else if (cancelledByRole === USER_ROLE.issuingBank) {
      result[cancelledByRole] = DC_ISSUANCE_RESPONSE.CANCELLED;
    }
  }

  return result;
};

// const listPartiesResponses = (
//   locApp: DataWrapper<LOCApplicationState>,
//   loc: LOCState
// ) => {
//   const lcParties = locAppOriginalProps(locApp)?.parties
//   const responses = getIssuanceResponses(locApp, loc)
//   const map = new Map()

//   ;[
//     USER_ROLE.applicant,
//     USER_ROLE.beneficiary,
//     USER_ROLE.issuingBank,
//     USER_ROLE.confirmingBank,
//     USER_ROLE.availableWithBank,
//     USER_ROLE.advisingBank
//   ]
//     .map(role => ({
//       identity: LcPropsUtils.getPartyByRoleFromLcParties(role, lcParties),
//       response: responses[role]
//     }))
//     .forEach(({ identity, response }) => {
//       if (response && !map.has(identity)) {
//         map.set(identity, response)
//       }
//     })

//   return [...map.entries()]
// }

const getResponseByIdentity = (
  locApp: DataWrapper<LOCApplicationState>,
  loc: LOCState,
  identity: string
): LCResponseType | undefined => {
  const role =
    LcPropsUtils.getLastResponseRoleFromLcParties(
      identity,
      locApp?._data?.props?.parties,
      locApp?._data?.lcResponse
    ) ?? USER_ROLE.applicant;

  return getIssuanceResponses(locApp, loc)[role as keyof IssuanceResponsesType];
};

const getResponseByUser = (
  locApp: DataWrapper<LOCApplicationState>,
  loc: LOCState
) => {
  const role = userService.getCurrentRole();
  return getIssuanceResponses(locApp, loc)[role as keyof IssuanceResponsesType];
};

const LcStatusUtils = {
  getNextResponse,
  hasPartyAction,
  getIssuanceStatus,
  //   listPartiesResponses,
  getResponseByIdentity,
  getResponseByUser
};

export default LcStatusUtils;
