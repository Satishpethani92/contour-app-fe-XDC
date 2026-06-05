import {
  AmendmentAcceptance,
  AmendmentResponse,
  amendmentRoleToUserParty,
  AsynWorkflowStatusSummary,
  DataWrapper,
  FlowAmendment,
  FlowAmendmentType,
  LOCAmendmentState,
  Parties,
  PartiesMembership,
  PartyAmendmentResponse,
  StateProperties,
  UserParty,
  UserPartyType
} from 'src/types';
import {
  draft,
  draftActionArguments,
  draftActionFlow,
  draftAsyncStatus,
  draftLastUpdatedTime,
  draftProperties,
  draftStateId
} from 'src/appv2/utils/api/draft';
import { dataWrapperData } from 'src/appv2/utils/api/dataWrapper';
import {
  propsPartiesMembership,
  propsProperty
} from 'src/appv2/utils/api/stateProperties';
import LocAmendUtils from 'src/app/utils/dcAmendment/LocAmendUtils';
import { isNotEmpty } from '../validation';

export const locAmendmentLatest = (
  locAmendmentStates: DataWrapper<LOCAmendmentState>[]
) => locAmendmentStates?.[locAmendmentStates.length - 1];

export const locAmendmentData = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => dataWrapperData(locAmendmentState);

export const locAmendVersion = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => dataWrapperData(locAmendmentState)?.contractVersion;

export const locAmendLcVersion = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => dataWrapperData(locAmendmentState)?.lcVersion;

export const locNumberOfAmendment = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => dataWrapperData(locAmendmentState)?.numberOfAmendment;

export const locAmendmentId = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) =>
  draftStateId(locAmendmentState) ||
  locAmendmentData(locAmendmentState)?.linearId.id;

export const locAmendmentProposeDate = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => locAmendmentData(locAmendmentState)?.proposalDate;

export const locAmendmentConclusionDate = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => locAmendmentData(locAmendmentState)?.conclusionDate;

export const locAmendmentPrevConfirmingBank = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => locAmendmentData(locAmendmentState)?.prevConfirmingBank ?? undefined;

export const locAmendmentIssued = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => locAmendmentData(locAmendmentState)?.issued;

export const locAmendmentIsDiscarded = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) =>
  locAmendmentData(locAmendmentState)?.acceptanceStatus ===
  AmendmentAcceptance.Discarded;

export const locAmendmentIsContourApply = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => locAmendmentData(locAmendmentState)?.isContourApply ?? false;

// facts.lastChangedTime will modified by another amendment if not concluded,
// so lastUpdatedTime should return conclusionDate once concluded.
export const locAmendmentlastUpdatedTime = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) =>
  draftLastUpdatedTime(locAmendmentState) ||
  locAmendmentConclusionDate(locAmendmentState) ||
  locAmendmentData(locAmendmentState)?.facts.lastChangedTime;

export const locApplyAmendmentMarkAsIssuedDateTime = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => {
  if (locAmendmentIsContourApply(locAmendmentState)) {
    return locAmendmentData(locAmendmentState)?.markAsIssuedDetail
      ?.issuanceDatetime;
  }
};

export const locApplyAmendmentMarkAsIssuedTimezoneId = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => {
  if (locAmendmentIsContourApply(locAmendmentState)) {
    return locAmendmentData(locAmendmentState)?.markAsIssuedDetail?.timezoneId;
  }
};

export const locApplyAmendmentMarkAsIssuedDateAndTimezoneId = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => {
  if (locAmendmentIsContourApply(locAmendmentState)) {
    const dateTime = locApplyAmendmentMarkAsIssuedDateTime(locAmendmentState);
    const timezoneId =
      locApplyAmendmentMarkAsIssuedTimezoneId(locAmendmentState);
    return {
      dateTime,
      timezoneId
    };
  }
};

export const locAmendmentLastChangedParty = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) =>
  locAmendmentData(locAmendmentState)?.facts?.lastChangedByName ??
  locAmendmentData(locAmendmentState)?.facts?.lastChangedBy;

export const locAmendmentAsyncStatus = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
): AsynWorkflowStatusSummary | null => {
  const asyncStatus = draftAsyncStatus(locAmendmentState);
  return (
    asyncStatus && {
      ...asyncStatus,
      uuid: locAmendmentId(locAmendmentState)
    }
  );
};

export const locAmendmentIsActive = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) =>
  draft(locAmendmentState) ??
  locAmendmentData(locAmendmentState)?.acceptanceStatus ===
    AmendmentAcceptance.Active;

export const locAmendmentOriginalProps = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
): StateProperties | undefined =>
  locAmendmentData(locAmendmentState)?.originalProps;

export const locAmendmentProps = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
): StateProperties | undefined => locAmendmentData(locAmendmentState)?.props;

export const locAmendmentDraftProps = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
): StateProperties | undefined => {
  const draftProps = draftProperties(locAmendmentState);
  return draftProps &&
    // Amendment draft props can be empty object and `ACCEPT` or `REJECT`.
    isNotEmpty(draftProps) &&
    typeof draftProps !== 'string'
    ? draftProps
    : undefined;
};

export const locAmendmentProperty = (
  locAmendmentState: DataWrapper<LOCAmendmentState>,
  key: string
) => {
  const data = locAmendmentData(locAmendmentState);
  return data && propsProperty(data, key, true);
};

export const locAmendmentPartiesMembership = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
): PartiesMembership | undefined => {
  const props =
    locAmendmentDraftProps(locAmendmentState) ??
    locAmendmentProps(locAmendmentState);
  return props && propsPartiesMembership(props);
};

/** @description last element is latest comment. */
export const locAmendmentComment = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => locAmendmentData(locAmendmentState)?.comments.slice(-1)[0];

export const locAmendmentIsReturned = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => {
  if (!locAmendmentIsActive(locAmendmentState)) {
    return false;
  }

  const lastChangeByParty = LocAmendUtils.getLastChangedRole(locAmendmentState);

  if (!lastChangeByParty) {
    return false;
  }

  const amResponse = locAmendmentState?._data?.amendmentResponse;

  switch (lastChangeByParty) {
    case UserParty.applicant:
      return amResponse?.applicant === AmendmentResponse.REJECT;
    case UserParty.beneficiary:
      return amResponse?.beneficiary === AmendmentResponse.REJECT;
    case UserParty.issuingBank:
      return amResponse?.issuingBank === false;
    default:
      return false;
  }
};

export const locAmendmentRespondParty = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => {
  if (locAmendmentState._data?.nextResponseRole) {
    return amendmentRoleToUserParty[locAmendmentState._data.nextResponseRole];
  }

  const draftFlow = draftActionFlow(locAmendmentState) as FlowAmendmentType;
  switch (draftFlow) {
    case FlowAmendment.PROPOSE_AMENDMENT_TO_APPLICANT:
      return UserParty.beneficiary;
    case FlowAmendment.PROPOSE_AMENDMENT_TO_BENEFICIARY:
    case FlowAmendment.PROPOSE_AMENDMENT_TO_ISSUING_BANK:
      return UserParty.applicant;
  }
};

export const locAmendmentInitiateByApplicant = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => locAmendmentData(locAmendmentState)?.initiatedByApplicant;

export const locAmendmentDraftFlow = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
) => {
  const byApplicant = locAmendmentInitiateByApplicant(locAmendmentState);
  const nextResponseParty = locAmendmentRespondParty(locAmendmentState);
  const draftProps = draftProperties(locAmendmentState);
  const draftArgs = draftActionArguments(locAmendmentState);

  let draftFlow = draftActionFlow(locAmendmentState) as FlowAmendmentType;

  switch (draftFlow) {
    case FlowAmendment.APPLICANT_REJECT_AMENDMENT:
      draftFlow = byApplicant
        ? FlowAmendment.APPLICANT_REJECT_AMENDMENT_DISCARD
        : FlowAmendment.APPLICANT_REJECT_AMENDMENT_REJECT;
      break;
    case FlowAmendment.BENEFICIARY_NEGOTIATION:
      if (draftProps === 'ACCEPT') {
        draftFlow = FlowAmendment.BENEFICIARY_NEGOTIATION_ACCEPT;
      } else if (draftProps === 'REJECT') {
        draftFlow = byApplicant
          ? FlowAmendment.BENEFICIARY_NEGOTIATION_REJECT
          : FlowAmendment.BENEFICIARY_NEGOTIATION_DISCARD;
      }
      break;
    case FlowAmendment.BANK_ADVISE:
      if (draftArgs?.lcReference) {
        switch (nextResponseParty) {
          case UserParty.confirmingBank:
            draftFlow = draftArgs?.withConfirmation
              ? FlowAmendment.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK
              : FlowAmendment.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK;
            break;
          case UserParty.availableWithBank:
            draftFlow = FlowAmendment.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK;
            break;
          case UserParty.advisingBank:
            draftFlow = FlowAmendment.BANK_ADVISE_NEW_ADVISING_BANK;
            break;
        }
      } else {
        switch (nextResponseParty) {
          case UserParty.issuingBank:
            draftFlow = FlowAmendment.BANK_ADVISE_ISSUING_BANK;
            break;
          case UserParty.prevConfirmingBank:
            draftFlow = FlowAmendment.BANK_ADVISE_PREV_CONFIRMING_BANK;
            break;
          case UserParty.confirmingBank:
            draftFlow = draftArgs?.withConfirmation
              ? FlowAmendment.BANK_ADVISE_WITH_CONFIRMATION_CONFIRMING_BANK
              : FlowAmendment.BANK_ADVISE_WITHOUT_CONFIRMATION_CONFIRMING_BANK;
            break;
          case UserParty.availableWithBank:
            draftFlow = FlowAmendment.BANK_ADVISE_AVAILABLE_WITH_BANK;
            break;
          case UserParty.advisingBank:
            draftFlow = FlowAmendment.BANK_ADVISE_ADVISING_BANK;
            break;
        }
      }
      break;
    case FlowAmendment.BANK_REJECT:
      switch (nextResponseParty) {
        case UserParty.prevConfirmingBank:
          draftFlow = FlowAmendment.BANK_REJECT_PREV_CONFIRMING_BANK;
          break;
        case UserParty.confirmingBank:
          draftFlow = FlowAmendment.BANK_REJECT_CONFIRMING_BANK_AM;
          break;
        case UserParty.availableWithBank:
          draftFlow = FlowAmendment.BANK_REJECT_AVAILABLE_WITH_BANK_AM;
          break;
        case UserParty.advisingBank:
          draftFlow = FlowAmendment.BANK_REJECT_ADVISING_BANK_AM;
          break;
      }
      break;
  }
  return draftFlow;
};

export const locAmendmentIsNewBank = (
  locAmendmentState: DataWrapper<LOCAmendmentState>,
  party: Extract<
    UserPartyType,
    'confirmingBank' | 'availableWithBank' | 'advisingBank'
  >
): boolean => {
  const partyPropKeys = {
    [UserParty.confirmingBank]: ['confirmingBank', 'confirmedLCRef'],
    [UserParty.availableWithBank]: ['availableWithBank', 'availableWithLCRef'],
    [UserParty.advisingBank]: ['advisingBank', 'advisedLCRef']
  }[party] as [keyof Parties, keyof StateProperties];
  const originalProps = locAmendmentOriginalProps(locAmendmentState);
  const confirmingBank = originalProps?.parties[partyPropKeys[0]];
  const confirmingBankRef = originalProps?.[partyPropKeys[1]];
  const newConfirmingBank =
    locAmendmentProps(locAmendmentState)?.parties[partyPropKeys[0]];
  return newConfirmingBank !== confirmingBank || !confirmingBankRef;
};

/** @description
 * - `*` - Response party
 * - `^` - Response party with conditions
 * - `.` - No response
 * - `C` - Applied
 * - `A` - Approved or Endorsed
 * - `R` - Rejected or Returned
 * - `E` - Edited
 */
export const locAmendmentResponseCodex = (
  locAmendmentState: DataWrapper<LOCAmendmentState>
): string => {
  const amResponse = locAmendmentState?._data?.amendmentResponse;
  const byApplicant = locAmendmentInitiateByApplicant(locAmendmentState);
  let respondParty = locAmendmentRespondParty(locAmendmentState);
  let previousRespondParty =
    LocAmendUtils.getLastChangedRole(locAmendmentState);
  const responseCode = ['.', '.', '.', '.', '.', '.', '.'];

  if (!amResponse) {
    return responseCode.join('');
  }

  // @todo inconsistent in API property key,
  // `availableWithBank` and `nominatedBank` uses inter-changebly.
  respondParty =
    respondParty === UserParty.availableWithBank
      ? UserParty.nominatedBank
      : respondParty;
  previousRespondParty =
    previousRespondParty === UserParty.availableWithBank
      ? UserParty.nominatedBank
      : previousRespondParty;
  (
    [
      'applicant',
      'beneficiary',
      'issuingBank',
      'confirmingBank',
      'prevConfirmingBank',
      'nominatedBank',
      'advisingBank'
    ] as (keyof PartyAmendmentResponse)[]
  ).forEach((key, index) => {
    if (respondParty === key) {
      if (
        (key === 'applicant' && !byApplicant) ||
        (key === 'beneficiary' && byApplicant)
      ) {
        responseCode[index] = '^';
      } else if (
        (key === 'confirmingBank' &&
          locAmendmentIsNewBank(locAmendmentState, UserParty.confirmingBank)) ||
        (key === 'nominatedBank' &&
          locAmendmentIsNewBank(
            locAmendmentState,
            UserParty.availableWithBank
          )) ||
        (key === 'advisingBank' &&
          locAmendmentIsNewBank(locAmendmentState, UserParty.advisingBank))
      ) {
        responseCode[index] = '^';
      } else {
        responseCode[index] = '*';
      }
    } else if (
      responseCode[2] === 'A' ||
      (previousRespondParty !== key &&
        (key !== 'issuingBank' ||
          (key === 'issuingBank' && respondParty === 'applicant')))
    ) {
      responseCode[index] = '.';
    } else if (typeof amResponse[key] === 'boolean') {
      responseCode[index] = amResponse[key] ? 'A' : 'R';
    } else if (amResponse[key]) {
      responseCode[index] =
        amResponse[key] === AmendmentResponse.APPLIED
          ? 'C'
          : amResponse[key] === AmendmentResponse.ENDORSE
          ? 'A'
          : amResponse[key] === AmendmentResponse.REJECT
          ? 'R'
          : 'E';
    }
  });

  return responseCode.join('');
};
