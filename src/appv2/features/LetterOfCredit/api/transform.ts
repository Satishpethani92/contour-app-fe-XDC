import { AMENDMENT_STATUS } from 'src/app/constant/DCAmendment';
import { DP_STATUS } from 'src/app/constant/DP';
import {
  translateDpSubStatus,
  translateLcSubStatus,
  translateLocAmendSubStatus
} from 'src/appv2/features/DcList/format';
import {
  getDpActionObj,
  getLcStatus,
  getLocAmendActionObj
} from 'src/appv2/features/DcList/utils/dcListUtils';
import { nameParser } from 'src/app/pipes';
import {
  draftId,
  draftIsRequestConfirmation,
  draftStatus
} from 'src/appv2/utils/api/draft';
import {
  locAmendmentAsyncStatus,
  locAmendmentConclusionDate,
  locNumberOfAmendment,
  locAmendmentDraftProps,
  locAmendmentId,
  locAmendmentIsContourApply,
  locAmendmentIsDiscarded,
  locAmendmentIssued,
  locAmendmentProposeDate,
  locAmendmentProps,
  locAmendLcVersion
} from 'src/appv2/utils/api/locAmendmentState';
import {
  locAppAsyncStatus,
  locAppProps,
  locAppStateId
} from 'src/appv2/utils/api/locApplicationState';
import {
  locApplyMarkAsIssuedDateTime,
  locApplyMarkAsIssuedTimezoneId,
  locStateAsyncStatus,
  locStateConclusionDate,
  locStateId,
  locStateIsContourApply,
  locStateIssueDate,
  locStateLatest,
  locStateLcVersion,
  locStateNumberOfAmendment,
  locStateProperties,
  locStateRequestingConfirmation
} from 'src/appv2/utils/api/locState';
import {
  membershipDisplayName,
  membershipIdentityByParty
} from 'src/appv2/utils/api/membership';
import {
  presentationSequenceNumber,
  presentationStateAsyncStatus,
  presentationStateDate,
  presentationStateId,
  presentationStateProps
} from 'src/appv2/utils/api/presentationState';
import { propsPartiesMembershipList } from 'src/appv2/utils/api/stateProperties';
import { arrayMergeAndUniqueBy } from 'src/appv2/utils/array';
import {
  ActivityLogDraftHistoryActionLogUI,
  ActivityLogResponse,
  CurrentApproverState,
  DataWrapper,
  DemandPresentationState,
  DescriptiveStatus,
  DraftComment,
  LOCAmendmentState,
  LOCApplicationAggregated,
  LOCApplicationState,
  LOCState,
  Membership,
  StatePropertiesObject,
  StateType,
  UserInfo
} from 'src/types';
import { LetterOfCreditStateObjectUI } from '../redux';
import StateUtils from 'src/appv2/utils/StateUtils';
import { DpStatus } from 'src/appv2/features/DcList/DpStatus';

export const sortedAmendments = (
  entity: LOCApplicationAggregated
): DataWrapper<LOCAmendmentState>[] =>
  [...(entity?.locAmend ?? [])].sort((item1, item2) => {
    const item1Time = locAmendmentProposeDate(item1);
    const item2Time = locAmendmentProposeDate(item2);
    return item1Time && item2Time ? item2Time - item1Time : 0;
  });

export const sortedPresentations = (
  entity: LOCApplicationAggregated
): DataWrapper<DemandPresentationState>[] =>
  [...(entity?.dpList ?? [])].sort((item1, item2) => {
    const item1Time = presentationStateDate(item1);
    const item2Time = presentationStateDate(item2);
    return item1Time && item2Time ? item2Time - item1Time : 0;
  });

export const entityToLatestUI = (
  entity: LOCApplicationAggregated,
  amendments: DataWrapper<LOCAmendmentState>[]
): LetterOfCreditStateObjectUI => {
  const latestLoc = locStateLatest(entity.locList);
  // Fallback to 0, though it shouldn't. If there's no LOCState at all, the latest version section should not appear.
  // Also, LOCState and LOCAmendmentState is shared in the same flow, both should exists together after Beneficiary conclude the Amendment.
  const lcVersion = locStateLcVersion(latestLoc) ?? 0;

  const terminated = StateUtils.isStateTerminated(latestLoc);
  const requestingConfirmation = locStateRequestingConfirmation(latestLoc);
  const { cancellationApproved } = entity;
  const drafting =
    draftIsRequestConfirmation(latestLoc) || requestingConfirmation;
  const lcStatus =
    cancellationApproved || drafting ? getLcStatus(entity, true) : undefined;
  const isContourApply = locStateIsContourApply(latestLoc);

  const locAmendmentIndex = amendments.findIndex(
    amendment => locAmendLcVersion(amendment) === lcVersion
  );
  // pre 9.0.0 will be according to index, unless it's original
  const index =
    locStateNumberOfAmendment(latestLoc) ??
    (lcVersion === 0 ? lcVersion : amendments.length - locAmendmentIndex);

  /**
   * Original DC (lcVersion 0) will use issuance time from latestLoc
   * Amendment 9.0.0 onwards will use conclusion date from latestLoc
   * Amendment < 9.0.0  will use conclusion date from amendment
   * Else, undefined (no timestamp displayed)
   */
  let lastUpdatedTime =
    lcVersion === 0
      ? locStateIssueDate(latestLoc)
      : locStateNumberOfAmendment(latestLoc)
      ? locStateConclusionDate(latestLoc)
      : locAmendmentIndex > -1
      ? locAmendmentConclusionDate(amendments[locAmendmentIndex])
      : undefined;
  let lastUpdatedTimezone: string | undefined = '';
  /**
   * @note Contour apply DCOverview shows issued date as per the issued timezone.
   * Timezone needs to be specified only contour apply.
   * 4C shows as per the user's timezone.
   */
  if (isContourApply) {
    lastUpdatedTime = locApplyMarkAsIssuedDateTime(latestLoc);
    lastUpdatedTimezone = locApplyMarkAsIssuedTimezoneId(latestLoc);
  }
  return {
    id: locStateId(latestLoc)!,
    index,
    draftId: drafting ? draftId(latestLoc) : undefined,
    draftStatus: drafting ? draftStatus(entity, latestLoc) : undefined,
    drafting,
    hasAction: lcStatus?.hasAction,
    hasPartyAction: lcStatus?.hasPartyAction ?? false,
    status: lcStatus?.mainStatus,
    substatus: lcStatus
      ? translateLcSubStatus(
          lcStatus.hasPartyAction,
          lcStatus.subStatus,
          lcStatus.draftStatus
        )
      : undefined,
    request: (latestLoc && locStateAsyncStatus(latestLoc)) ?? undefined,
    lastUpdatedTime,
    lastUpdatedTimezone,
    isContourApply: !!isContourApply,
    amountDrawn: undefined,
    terminated
  };
};

export const entityToOriginalUI = (
  entity: LOCApplicationAggregated,
  currentUser: any,
  locState?: DataWrapper<LOCState>
): LetterOfCreditStateObjectUI => {
  const terminated = StateUtils.isStateTerminated(locState);
  const lcStatus = getLcStatus(entity, currentUser);
  const { descriptiveStatus, locApp } = entity;
  const original =
    descriptiveStatus === DescriptiveStatus.CANCELLED && !!locState;
  return {
    id: original ? locStateId(locState)! : locAppStateId(locApp)!,
    index: 0,
    draftId: lcStatus.draftId,
    draftStatus: lcStatus.draftStatus,
    drafting: descriptiveStatus === DescriptiveStatus.DRAFT_IN_PROGRESS,
    hasAction: lcStatus.hasAction,
    hasPartyAction: lcStatus.hasPartyAction ?? false,
    status: lcStatus.mainStatus,
    substatus: translateLcSubStatus(
      lcStatus.hasPartyAction,
      lcStatus.subStatus,
      lcStatus.draftStatus
    ),
    request:
      (original ? locStateAsyncStatus(locState) : locAppAsyncStatus(locApp)) ??
      undefined,
    lastUpdatedTime: undefined,
    amountDrawn: undefined,
    terminated
  };
};

export const amendmentsToAmendmentsUI = (
  amendments: DataWrapper<LOCAmendmentState>[],
  currentApprovers: CurrentApproverState,
  currentUser: any,
  entity: LOCApplicationAggregated,
  isCancelled?: boolean
): LetterOfCreditStateObjectUI[] => {
  const mappedAmendments = amendments.map(amendment => {
    const amendmentAction = getLocAmendActionObj(
      amendment,
      currentApprovers,
      currentUser,
      entity,
      isCancelled
    );
    return {
      id: locAmendmentId(amendment)!,
      draftId: amendmentAction.draftId,
      draftStatus: amendmentAction.draftStatus,
      drafting:
        !!amendmentAction.status &&
        [
          AMENDMENT_STATUS.PROPOSAL.key,
          AMENDMENT_STATUS.PROPOSAL_APPLICANT.key,
          AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.key,
          AMENDMENT_STATUS.NEGOTIATION_APPLICANT.key,
          AMENDMENT_STATUS.NEGOTIATION_APPLICANT_APPLIED.key,
          AMENDMENT_STATUS.NEGOTIATION_APPLICANT_ENDORSE.key,
          AMENDMENT_STATUS.NEGOTIATION_APPLICANT_EDIT.key,
          AMENDMENT_STATUS.NEGOTIATION_APPLICANT_REJECT.key,
          AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_APPLIED.key,
          AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_ENDORSE.key,
          AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_EDIT.key,
          AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_REJECT.key
        ].includes(amendmentAction.status),
      hasAction: amendmentAction.hasAction,
      hasPartyAction: amendmentAction.hasPartyAction,
      status: amendmentAction.status,
      substatus: translateLocAmendSubStatus(
        amendmentAction.hasPartyAction,
        amendmentAction.status,
        amendmentAction.draftStatus
      ),
      request: locAmendmentAsyncStatus(amendment) ?? undefined,
      lastUpdatedTime: undefined,
      amountDrawn: undefined,
      issued: locAmendmentIssued(amendment),
      isDiscarded: locAmendmentIsDiscarded(amendment),
      lcVersion: locAmendLcVersion(amendment),
      proposalDate: locAmendmentProposeDate(amendment),
      numberOfAmendment: locNumberOfAmendment(amendment),
      isContourApply: locAmendmentIsContourApply(amendment),
      terminated: amendmentAction.isTerminated
    };
  });

  mappedAmendments.sort((a, b) =>
    a.proposalDate && b.proposalDate ? b.proposalDate - a.proposalDate : 0
  );

  return mappedAmendments.map((a, i, c) => ({
    ...a,
    index: a.numberOfAmendment ?? c.length - i
  }));
};

export const presentationsToPresentationsUI = async (
  presentations: DataWrapper<DemandPresentationState>[],
  currentApprovers: CurrentApproverState,
  currentUser: any,
  dpCancelled: boolean,
  entity: LOCApplicationAggregated
): Promise<LetterOfCreditStateObjectUI[]> => {
  const presentationIndexAvailable = presentations.every(presentation =>
    presentationSequenceNumber(presentation)
  );
  const presentationsUIPromise = presentations.map(
    async (presentation, index, array) => {
      const presentationAction: DpStatus = await getDpActionObj(
        presentation,
        currentApprovers,
        currentUser,
        dpCancelled,
        false,
        entity
      );
      const generatedIndex = array.length - index;
      return {
        id: presentationStateId(presentation)!,
        index: presentationIndexAvailable
          ? presentationSequenceNumber(presentation) || 0
          : generatedIndex,
        draftId: presentationAction.draftId,
        draftStatus: presentationAction.draftStatus,
        drafting: presentationAction.status === DP_STATUS.BENEFICIARY_PRESENT,
        hasAction: presentationAction.hasAction,
        hasPartyAction: presentationAction.hasPartyAction,
        status: presentationAction.status,
        substatus: translateDpSubStatus(presentationAction),
        request: presentationStateAsyncStatus(presentation) ?? undefined,
        lastUpdatedTime: presentationAction.lastUpdatedTime,
        amountDrawn: presentationAction.amountDrawn,
        terminated: presentationAction.status === DP_STATUS.TERMINATED
      };
    }
  );

  return Promise.all(presentationsUIPromise);
};

export const getIdentityDisplayNamefromMembershipSnapshot = (
  stateObject: DataWrapper<StatePropertiesObject | DemandPresentationState>,
  identity: string
) => {
  let locProps = locStateProperties(stateObject as DataWrapper<LOCState>);
  switch (stateObject?._type) {
    case StateType.LOCApplicationState:
      locProps = locAppProps(stateObject as DataWrapper<LOCApplicationState>);
      break;
    case StateType.LOCAmendmentState:
      locProps =
        locAmendmentDraftProps(stateObject as DataWrapper<LOCAmendmentState>) ??
        locAmendmentProps(stateObject as DataWrapper<LOCAmendmentState>);
      break;
    case StateType.DemandPresentationState:
      locProps = presentationStateProps(
        stateObject as DataWrapper<DemandPresentationState>
      );
      break;
  }

  const memberships = arrayMergeAndUniqueBy(
    nameParser.getActiveMemberships() as Membership[],
    (locProps && propsPartiesMembershipList(locProps)) ?? [],
    'clientId'
  );
  const party = membershipIdentityByParty(memberships)(identity);
  return party ? membershipDisplayName(party) : identity;
};

export const getFormActivityLogs = (
  activityLogs: ActivityLogResponse[],
  currentIdentityAllUsers: UserInfo[],
  stateObject: DataWrapper<StatePropertiesObject | DemandPresentationState>
): ActivityLogResponse<ActivityLogDraftHistoryActionLogUI>[] => {
  return activityLogs.map(log => {
    return {
      ...log,
      identity: getIdentityDisplayNamefromMembershipSnapshot(
        stateObject,
        log.identity
      ),
      actionLog: log.actionLog && {
        ...log.actionLog,
        to: log.actionLog?.to
          ? getIdentityDisplayNamefromMembershipSnapshot(
              stateObject,
              log.actionLog.to
            )
          : undefined,
        through: log.actionLog?.through
          ? getIdentityDisplayNamefromMembershipSnapshot(
              stateObject,
              log.actionLog.through
            )
          : undefined,
        party: log.actionLog?.party
          ? getIdentityDisplayNamefromMembershipSnapshot(
              stateObject,
              log.actionLog.party
            )
          : undefined
      },
      draftHistory: log.draftHistory.reverse().map(d => {
        const userDisplayName =
          currentIdentityAllUsers.find(user => user.scopedId === d.scopedId)
            ?.displayName || d.scopedId;
        return {
          ...d,
          actionLog: d.actionLog && {
            ...d.actionLog,
            draftUserDisplayName: userDisplayName,
            to: d.actionLog?.to
              ? getIdentityDisplayNamefromMembershipSnapshot(
                  stateObject,
                  d.actionLog.to
                )
              : undefined,
            through: d.actionLog?.through
              ? getIdentityDisplayNamefromMembershipSnapshot(
                  stateObject,
                  d.actionLog.through
                )
              : undefined,
            party: d.actionLog?.party
              ? getIdentityDisplayNamefromMembershipSnapshot(
                  stateObject,
                  d.actionLog.party
                )
              : undefined
          }
        };
      })
    };
  });
};

export const getCommentsFromActivityLogs = (
  activityLogs: ActivityLogResponse[]
): DraftComment[] => {
  return activityLogs.reduce((state: DraftComment[], { draftHistory }) => {
    if (draftHistory.length) {
      const lastestDraft = [...draftHistory].reverse()[0];
      if (lastestDraft) {
        const { comments } = lastestDraft;
        return [...state, ...comments];
      }
    }
    return state;
  }, []);
};
