/* eslint-disable @typescript-eslint/no-extra-semi */
import LcPropsUtils from 'src/appv2/utils/LcPropsUtils';
import {
  AsynWorkflowStatusSummary,
  BeneficiaryLCResponse,
  BusinessAccess,
  DataWrapper,
  DcFlowType,
  DcFlowTypeType,
  DraftActionArguments,
  FlowApplicationDraft,
  FlowApplicationDraftType,
  Identity,
  LCResponse,
  LOCApplicationAggregated,
  LOCApplicationState,
  Nullable,
  PartiesMembership,
  StateProperties,
  UserParty
} from 'src/types';
import { dataWrapperData } from 'src/appv2/utils/api/dataWrapper';
import {
  draftActionArguments,
  draftActionComments,
  draftActionFlow,
  draftAsyncStatus,
  draftIsAmendment,
  draftIsCancellation,
  draftLastUpdatedTime,
  draftNextAction,
  draftProperties,
  draftStateId
} from 'src/appv2/utils/api/draft';
import {
  propsPartiesMembership,
  propsProperty
} from 'src/appv2/utils/api/stateProperties';
import {
  areExternalPartiesPresent,
  identityParties
} from 'src/appv2/utils/api/utils';

export const locAppStateData = (locApp: DataWrapper<LOCApplicationState>) =>
  dataWrapperData(locApp);

export const locAppStateVersion = (locApp: DataWrapper<LOCApplicationState>) =>
  locAppStateData(locApp)?.contractVersion;

export const locAppStateId = (locApp: DataWrapper<LOCApplicationState>) =>
  locAppStateData(locApp)?.linearId.id ?? draftStateId(locApp);

export const locAppStateRespondIdentity = (
  locApp: DataWrapper<LOCApplicationState>
) => locAppStateData(locApp)?.nextPartyToRespond;

export const locAppStateProperty = (
  locApp: DataWrapper<LOCApplicationState>,
  key: string
) => {
  const data = locAppStateData(locApp);
  return data && propsProperty(data, key);
};

export const isLocAppStateCreated = (
  locApp?: DataWrapper<LOCApplicationState> | null
  // eslint-disable-next-line no-underscore-dangle
): boolean => !!locApp?._data;

export const locAppStateLastChangedTime = (
  locApp: DataWrapper<LOCApplicationState>
) => locAppStateData(locApp)?.facts?.lastChangedTime;

// facts.lastChangedTime will modified on DEMAND_PRESENTATION,
// so lastUpdatedTime should return issueDate once ISSUED_AND_ADVISED or ISSUED_AND_REJECTED.
export const locAppStateLastUpdatedTime = (
  locApp: DataWrapper<LOCApplicationState>
) =>
  draftLastUpdatedTime(locApp) ||
  locAppStateData(locApp)?.issueDate ||
  locAppStateLastChangedTime(locApp);

export const locAppStateLastChangedIdentity = (
  locApp: DataWrapper<LOCApplicationState>
) =>
  locAppStateData(locApp)?.facts?.lastChangedByName ??
  locAppStateData(locApp)?.facts?.lastChangedBy;

export const locAppStateRespondParty = (
  locApp: DataWrapper<LOCApplicationState>
) =>
  draftIsCancellation(locApp)
    ? UserParty.issuingBank
    : LcPropsUtils.getNextResponseRoleFromLcParties(
        locApp?._data?.nextPartyToRespond,
        locApp?._data?.partiesFromStates,
        locApp?._data?.lcResponse
      ) ?? UserParty.applicant;

export const locAppStateIdentityParties = (
  locApp: DataWrapper<LOCApplicationState>,
  identity: Identity
) => identityParties(identity, locAppStateData(locApp)?.partiesFromStates);

export const locAppFinalized = (locApp: DataWrapper<LOCApplicationState>) => {
  const stateData = locAppStateData(locApp);
  if (!stateData) {
    return false;
  }
  return (
    typeof stateData.lcResponse?.advisingBank === 'boolean' &&
    !stateData.nextPartyToRespond
  );
};

export const locAppAsyncStatus = (
  locApp: DataWrapper<LOCApplicationState>
): AsynWorkflowStatusSummary | null => {
  const isAmendment = draftIsAmendment(locApp);

  // Amendment draft will reflect in LOCApplicationState,
  // let LOCAmendmentState handle async status instead.
  if (isAmendment) {
    return null;
  }

  const asyncStatus = draftAsyncStatus(locApp);
  return (
    asyncStatus && {
      ...asyncStatus,
      uuid: locAppStateId(locApp)
    }
  );
};

export const locAppOriginalProps = (
  locApp: DataWrapper<LOCApplicationState>
): StateProperties | undefined => {
  return locApp?._data?.originalProps ?? locApp?._data?.props;
};

export const locAppProps = (
  locApp: DataWrapper<LOCApplicationState>
): StateProperties | undefined => {
  return locAppStateData(locApp)?.props;
};

export const locAppWaiver = (
  locApp: DataWrapper<LOCApplicationState>
): boolean => {
  return (
    draftActionArguments(locApp)?.waiver ??
    locAppStateData(locApp)?.waiver ??
    false
  );
};

export const locAppIssueDate = (
  locApp: DataWrapper<LOCApplicationState>
): number | undefined =>
  draftProperties(locApp)?.issueDate ??
  locAppStateData(locApp)?.issueDate ??
  undefined;

export const locAppDraftArgs = (
  locApp: DataWrapper<LOCApplicationState>
): DraftActionArguments | undefined => draftActionArguments(locApp);

export const locAppPartiesMembership = (
  locApp: DataWrapper<LOCApplicationState>
): PartiesMembership | undefined => {
  const props = locAppProps(locApp);
  return props && propsPartiesMembership(props);
};

export const locAppIsContourApply = (
  locApp: DataWrapper<LOCApplicationState>
) => locAppStateData(locApp)?.isContourApply ?? false;

export const locAppType = (
  locApp: DataWrapper<LOCApplicationState>,
  isDraftApplication = false
): DcFlowTypeType => {
  let isFlowTypeApply = false;
  if (isDraftApplication) {
    const draftProps = draftProperties(locApp);
    isFlowTypeApply = !!(
      draftProps && areExternalPartiesPresent(draftProps.externalParties)
    );
  } else {
    const props = locAppProps(locApp);
    isFlowTypeApply =
      locAppIsContourApply(locApp) ||
      !!(props && areExternalPartiesPresent(props.externalParties));
  }
  return isFlowTypeApply ? DcFlowType.APPLY : DcFlowType.E2E;
};

export const locAppDraftComments = (locApp: DataWrapper<LOCApplicationState>) =>
  draftActionComments(locApp);

/** @description last element is latest comment. */
export const locAppComment = (locApp: DataWrapper<LOCApplicationState>) =>
  locAppStateData(locApp)?.comments.slice(-1)[0];

export const locAppIsReturned = (locApp: DataWrapper<LOCApplicationState>) => {
  const lastChangeBy = locAppStateLastChangedIdentity(locApp);
  const lastChangeByParties = lastChangeBy
    ? locAppStateIdentityParties(locApp, lastChangeBy)
    : undefined;

  if (!lastChangeByParties) {
    return false;
  }

  const lcResponse = locApp?._data?.lcResponse;

  if (lastChangeByParties.includes(UserParty.beneficiary)) {
    return lcResponse?.beneficiary === BeneficiaryLCResponse.REJECT;
  }

  if (lastChangeByParties.includes(UserParty.issuingBank)) {
    return lcResponse?.issuer === false;
  }

  return false;
};

export const locAppDraftFlow = (
  locApp: DataWrapper<LOCApplicationState>
): FlowApplicationDraftType | undefined => {
  const draftArgs = draftActionArguments(locApp);
  const role = locAppStateRespondParty(locApp);

  let draftFlow = draftActionFlow(locApp) as FlowApplicationDraftType;

  switch (draftFlow) {
    case FlowApplicationDraft.UPDATE_APPLICATION:
      if (role === UserParty.applicant) {
        draftFlow = FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_APPLICANT;
      } else if (role === UserParty.beneficiary) {
        switch (draftArgs?.beneficiaryResponse) {
          case BeneficiaryLCResponse.ENDORSE:
            draftFlow =
              FlowApplicationDraft.UPDATE_APPLICATION_ENDORSE_BY_BENEFICIARY;
            break;
          case BeneficiaryLCResponse.EDIT:
            draftFlow =
              FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_BENEFICIARY;
            break;
          case BeneficiaryLCResponse.REJECT:
            draftFlow =
              FlowApplicationDraft.UPDATE_APPLICATION_REJECT_BY_BENEFICIARY;
            break;
          default:
            break;
        }
      }
      break;
    case FlowApplicationDraft.BANK_REJECT:
      switch (role) {
        case UserParty.issuingBank:
          draftFlow = FlowApplicationDraft.BANK_REJECT_ISSUING_BANK;
          break;
        case UserParty.confirmingBank:
          draftFlow = FlowApplicationDraft.BANK_REJECT_CONFIRMING_BANK;
          break;
        case UserParty.availableWithBank:
          draftFlow = FlowApplicationDraft.BANK_REJECT_AVAILABLE_WITH_BANK;
          break;
        case UserParty.advisingBank:
          draftFlow = FlowApplicationDraft.BANK_REJECT_ADVISING_BANK;
          break;
        default:
          break;
      }
      break;
    default:
      break;
  }

  return draftFlow;
};

/** @description
 * Additional layer of flow mutation, avoid mess up `locAppDraftFlow`,
 * that utilises by legacy audit log.
 */
export const locAppFlowEnhance = (
  entity: LOCApplicationAggregated,
  locApp: DataWrapper<LOCApplicationState>
): FlowApplicationDraftType | undefined => {
  const isAmendment = draftIsAmendment(locApp);
  if (isAmendment) {
    return undefined;
  }
  const flow = locAppDraftFlow(locApp);
  const waiver = locAppWaiver(locApp);

  /**
   * @note Below flow mutation flow is to support edit application,
   * for approver rejecting drafts.
   */
  if (draftNextAction(entity, locApp) === BusinessAccess.CREATE) {
    switch (flow) {
      case FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK:
        return FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK_DRAFT_RETURN;
      case FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_APPLICANT:
        return FlowApplicationDraft.UPDATE_APPLICATION_TO_BENEFICIARY_DRAFT_RETURN;
    }
  }

  if (waiver) {
    switch (flow) {
      case FlowApplicationDraft.BANK_REJECT_ISSUING_BANK:
        return FlowApplicationDraft.BANK_REJECT_ISSUING_BANK_EDIT;
      case FlowApplicationDraft.ISSUING_BANK_ISSUE:
        return FlowApplicationDraft.ISSUING_BANK_ISSUE_EDIT;
    }
  }

  return flow;
};

/** @description
 * - `.` - No response
 * - `,` - No response and waiver
 * - `-` - No party
 * - `A` - Approved or Endorsed
 * - `R` - Rejected or Returned
 * - `E` - Edited
 */
export const locAppLcResponseCodex = (
  locApp: Nullable<DataWrapper<LOCApplicationState>>
): string => {
  const parties = locApp?._data?.partiesFromStates;
  const lcResponse = locApp?._data?.lcResponse;
  const responseCode = ['.', '.', '.', '.', '.', '.'];

  if (!lcResponse) {
    return responseCode.join('');
  }

  (
    [
      'applicant',
      'beneficiary',
      'issuer',
      'confirmingParty',
      'availableWithBank',
      'advisingBank'
    ] as (keyof LCResponse)[]
  ).forEach((key, index) => {
    if (typeof lcResponse[key] === 'boolean') {
      responseCode[index] = lcResponse[key] ? 'A' : 'R';
    } else if (lcResponse[key]) {
      responseCode[index] =
        lcResponse[key] === BeneficiaryLCResponse.ENDORSE
          ? 'A'
          : lcResponse[key] === BeneficiaryLCResponse.REJECT
          ? 'R'
          : 'E';
    } else if (
      key === 'issuer' &&
      responseCode[0] === 'A' &&
      responseCode[1] === 'A' &&
      locAppWaiver(locApp)
    ) {
      responseCode[index] = ',';
    } else if (
      (key === 'confirmingParty' &&
        responseCode[2] === 'A' &&
        !parties?.confirmingBank) ||
      (key === 'availableWithBank' &&
        responseCode[3] !== '.' &&
        !parties?.availableWithBank)
    ) {
      responseCode[index] = '-';
    }
  });

  return responseCode.join('');
};
