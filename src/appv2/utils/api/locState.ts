import { userService } from 'src/app/services';
import {
  AsynWorkflowStatusSummary,
  DataWrapper,
  DcFlowType,
  DcFlowTypeType,
  FlowApplicationDraft,
  FlowApplicationDraftType,
  Identity,
  LOCState,
  LocStateStatus,
  PartiesMembership,
  StateProperties,
  UserParty
} from 'src/types';
import { dataWrapperData } from 'src/appv2/utils/api/dataWrapper';
import {
  draftActionFlow,
  draftAsyncStatus,
  draftIsPresentation,
  draftProperties
} from 'src/appv2/utils/api/draft';
import {
  propsPartiesMembership,
  propsProperty
} from 'src/appv2/utils/api/stateProperties';
import {
  areExternalPartiesPresent,
  identityParties
} from 'src/appv2/utils/api/utils';

export const locStateOriginal = (locStates: DataWrapper<LOCState>[]) =>
  locStates?.find(locState => dataWrapperData(locState)?.lcVersion === 0);

export const locStateFirst = (locStates: DataWrapper<LOCState>[]) =>
  locStates?.[0];

export const locStateLcVersion = (locState: DataWrapper<LOCState>) =>
  dataWrapperData(locState)?.lcVersion;

export const locStateLatest = (locStates: DataWrapper<LOCState>[]) =>
  locStates?.reduce(
    (
      prev: DataWrapper<LOCState> | null | undefined,
      current: DataWrapper<LOCState>
    ) => {
      if (!prev) {
        return current;
      }

      const prevVersion = locStateLcVersion(prev) || 0;
      const currentVersion = locStateLcVersion(current) || 0;

      return currentVersion > prevVersion ? current : prev;
    },
    null
  ) as DataWrapper<LOCState>;

export const locStateData = (locState: DataWrapper<LOCState>) =>
  dataWrapperData(locState);

export const locStateVersion = (locState: DataWrapper<LOCState>) =>
  dataWrapperData(locState)?.contractVersion;

export const locStateId = (locState: DataWrapper<LOCState>) =>
  locStateData(locState)?.linearId.id;

export const locStateAmendmentId = (locState: DataWrapper<LOCState>) =>
  locStateData(locState)?.amendmentId?.id;

export const locStatePresentationIds = (locState: DataWrapper<LOCState>) =>
  locStateData(locState)?.presentations.map(uid => uid.id);

export const locStateProperties = (
  locState: DataWrapper<LOCState>
): StateProperties | undefined =>
  locStateData(locState)?.props ?? draftProperties(locState);

export const locStateType = (
  locState: DataWrapper<LOCState>
): DcFlowTypeType => {
  const props = locStateProperties(locState);
  return props && areExternalPartiesPresent(props.externalParties)
    ? DcFlowType.APPLY
    : DcFlowType.E2E;
};
export const locStateProperty = (
  locState: DataWrapper<LOCState>,
  key: string
) => {
  const data = locStateData(locState);
  return data && propsProperty(data, key);
};

export const locStateIsContourApply = (locState: DataWrapper<LOCState>) =>
  locStateData(locState)?.isContourApply;

export const locStateNumberOfAmendment = (locState: DataWrapper<LOCState>) =>
  dataWrapperData(locState)?.numberOfAmendment;

export const locStateConclusionDate = (locState: DataWrapper<LOCState>) =>
  dataWrapperData(locState)?.conclusionDate;

export const locApplyMarkAsIssuedDateTime = (
  locState: DataWrapper<LOCState>
) => {
  if (locStateIsContourApply(locState)) {
    return locStateData(locState)?.markAsIssuedDetail?.issuanceDatetime;
  }
};

export const locApplyMarkAsIssuedTimezoneId = (
  locState: DataWrapper<LOCState>
) => {
  if (locStateIsContourApply(locState)) {
    return locStateData(locState)?.markAsIssuedDetail?.timezoneId;
  }
};

export const locStateTransactionType = (locState: DataWrapper<LOCState>) => {
  return locStateIsContourApply(locState) ? DcFlowType.APPLY : DcFlowType.E2E;
};

export const locStateLcVerion = (locState: DataWrapper<LOCState>) =>
  locStateData(locState)?.lcVersion;

export const locStateConfirmation = (locState: DataWrapper<LOCState>) =>
  !!locStateData(locState)?.confirmation;

export const locStateBankDCRef = (locState: DataWrapper<LOCState>) => ({
  [UserParty.advisingBank]: locStateProperty(locState, 'advisedLCRef'),
  [UserParty.availableWithBank]: locStateProperty(
    locState,
    'availableWithLCRef'
  ),
  [UserParty.confirmingBank]: locStateProperty(locState, 'confirmedLCRef'),
  [UserParty.issuingBank]: locStateProperty(locState, 'issuedLCRef')
});

export const locStateBankAddress = (locState: DataWrapper<LOCState>) => ({
  [UserParty.advisingBank]: locStateProperty(
    locState,
    'partyAddresses.advisingBank'
  ),
  [UserParty.availableWithBank]: locStateProperty(
    locState,
    'partyAddresses.availableWithBank'
  ),
  [UserParty.confirmingBank]: locStateProperty(
    locState,
    'partyAddresses.confirmingBank'
  ),
  [UserParty.issuingBank]: locStateProperty(
    locState,
    'partyAddresses.issuingBank'
  )
});

export const locStatePartiesMembership = (
  locState: DataWrapper<LOCState>
): PartiesMembership | undefined => {
  const props = locStateProperties(locState);
  return props && propsPartiesMembership(props);
};

export const locStateIssueDate = (locState: DataWrapper<LOCState>) =>
  locStateData(locState)?.issueDate;
/**
 * @todo Find a consistent way to determine the last changed time, which requires API change.
 * @note facts.lastChangedTime will modified on DEMAND_PRESENTATION.
 * so lastUpdatedTime should return issueDate once ISSUED_AND_ADVISED or ISSUED_AND_REJECTED.
 * Contour apply should return lastChangedTime as issued date is not generated by sytem
 */

export const locStatelastUpdatedTime = (locState: DataWrapper<LOCState>) =>
  locStateIsContourApply(locState)
    ? locStateData(locState)?.facts?.lastChangedTime
    : locStateIssueDate(locState) ||
      locStateData(locState)?.facts?.lastChangedTime;

export const locStateLastChangedParty = (locState: DataWrapper<LOCState>) =>
  locStateData(locState)?.facts?.lastChangedByName ??
  locStateData(locState)?.facts?.lastChangedBy;

export const locStateParties = (locState?: DataWrapper<LOCState>) =>
  locState ? locStateData(locState)?.partiesFromStates : undefined;

export const locStateIdentityParties = (
  locState: DataWrapper<LOCState>,
  identity: Identity
) => identityParties(identity, locStateParties(locState));

export const locStatePermittedRecipients = (
  locState: DataWrapper<LOCState>
) => {
  const userRole = userService.getCurrentRole();
  const data = locStateData(locState);

  return userRole === UserParty.beneficiary &&
    data?.partiesFromStates.availableWithBank
    ? data?.permittedDemandPresentationRecipients ?? []
    : undefined;
};

export const locStateRequestingConfirmation = (
  locState: DataWrapper<LOCState>
) => {
  const stateData = locStateData(locState);
  if (!stateData) {
    return false;
  }
  return stateData.confirmationRequested && !stateData.confirmation;
};

export const locStateIsAdvised = (locState: DataWrapper<LOCState>) => {
  if (!locState) {
    return false;
  }
  const parties = locStateParties(locState);
  const advised = locStateData(locState)?.advised;
  return !!(
    (!parties?.confirmingBank || advised?.confirmingBank !== null) &&
    (!parties?.availableWithBank || advised?.nominatedBank !== null) &&
    (!parties?.advisingBank || advised?.advisingBank !== null)
  );
};

export const locStateIsRequestAble = (locState: DataWrapper<LOCState>) =>
  (locStateData(locState)?.canRequestConfirmation ?? false) &&
  locStateIsAdvised(locState);

export const locStateIsAmendOrPresentAble = (
  locState: DataWrapper<LOCState>
) => {
  const stateData = locStateData(locState);
  return stateData
    ? stateData?.isContourApply ||
        ([LocStateStatus.ISSUED, LocStateStatus.DEMAND_PRESENTATION].some(
          status => status === stateData.status
        ) &&
          locStateIsAdvised(locState))
    : false;
};

export const locStateAsyncStatus = (
  locState: DataWrapper<LOCState>
): AsynWorkflowStatusSummary | null => {
  const isPresentation = draftIsPresentation(locState);

  // Presentation draft will reflect in LOCState,
  // let DemandPresentationState handle async status instead.
  if (isPresentation) {
    return null;
  }

  const asyncStatus = draftAsyncStatus(locState);
  return (
    asyncStatus && {
      ...asyncStatus,
      uuid: locStateId(locState)
    }
  );
};

export const locStateParticipants = (locState: DataWrapper<LOCState>) =>
  locStateData(locState)?.participants;

export const locStateDraftFlow = (
  locState: DataWrapper<LOCState>
): FlowApplicationDraftType | undefined => {
  const isPresentation = draftIsPresentation(locState);
  return isPresentation
    ? undefined
    : (draftActionFlow(locState) as FlowApplicationDraftType);
};

export const locStateRespondParty = (locState: DataWrapper<LOCState>) => {
  const isPresentation = draftIsPresentation(locState);

  if (isPresentation) {
    return undefined;
  }

  const draftFlow = locStateDraftFlow(locState);

  if (draftFlow === FlowApplicationDraft.LOC_REQUEST_CONFIRMATION) {
    return UserParty.beneficiary;
  }

  return locStateRequestingConfirmation(locState)
    ? UserParty.confirmingBank
    : undefined;
};

/** @description
 * - `.` - No response
 * - `A` - Approved
 * - `R` - Rejected
 */
export const locStateCodex = (locState: DataWrapper<LOCState>): string => {
  const stateData = locStateData(locState);
  const responseCode = ['.', '.'];

  if (!stateData) {
    return responseCode.join('');
  }

  if (stateData.confirmationRequested) {
    responseCode[0] = 'A';
  }

  responseCode[1] = stateData.confirmation ? 'A' : 'R';

  return responseCode.join('');
};
