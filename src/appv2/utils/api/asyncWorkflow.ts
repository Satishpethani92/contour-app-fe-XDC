/* eslint-disable no-underscore-dangle */
// TODO: not use in appv2.
// Data flow in appv2 is derived from respective states,
// so its more natural to includes pending derived data in respective apis.
import {
  Draft,
  LOCApplicationAggregated,
  AsynWorkflowStatusSummary,
  FullAsyncWorkflowStatusSummary,
  StateObject,
  DataWrapper,
  LOCState,
  LOCAmendmentState,
  LOCApplicationState,
  DemandPresentationState,
  DraftConsumeType,
  AsyncWorkflowStatus
} from 'src/types';
import { locStateLatest } from './locState';
import {
  draft,
  draftStateId,
  draftIsAmendment,
  draftIsPresentation
} from './draft';
import { dataWrapperDataId } from './dataWrapper';

export function getAsyncWorkflowStateFromDraft(
  draftState: Draft
): AsynWorkflowStatusSummary {
  const failed = draftState.consumeType === DraftConsumeType.FAILED;
  const pending =
    !failed &&
    draftState.canNowExecute &&
    Boolean(draftState.executionReferenceId) &&
    !draftState.transactionId;
  return {
    failed,
    pending,
    status: pending
      ? AsyncWorkflowStatus.PENDING
      : failed
      ? AsyncWorkflowStatus.FAILED
      : null,
    draftId: draftState.action.id,
    recordedAt: draftState.recordedAt
  };
}

export function getAsyncWorkflowState<T extends StateObject>(
  state?: DataWrapper<T> | null
): AsynWorkflowStatusSummary | null {
  const currentDraft = state && draft(state);
  return currentDraft
    ? {
        ...getAsyncWorkflowStateFromDraft(currentDraft),
        uuid: state && (dataWrapperDataId(state) || draftStateId(state))
      }
    : null;
}

export function getAsyncWorkflowStateList<T extends StateObject>(
  states?: DataWrapper<T>[]
): AsynWorkflowStatusSummary[] | null {
  return states?.length
    ? states
        .reduce<AsynWorkflowStatusSummary[]>((asyncStateList, state) => {
          const interimStatus = getAsyncWorkflowState(state);
          if (interimStatus?.pending || interimStatus?.failed) {
            asyncStateList.push(interimStatus);
          }
          return asyncStateList;
        }, [])
        .sort((stateA, stateB) => stateA.recordedAt - stateB.recordedAt)
    : null;
}

export function consolidateInterimStatus(
  loc: DataWrapper<LOCState>,
  locApp: DataWrapper<LOCApplicationState>,
  amendments?: DataWrapper<LOCAmendmentState>[],
  presentations?: DataWrapper<DemandPresentationState>[]
): FullAsyncWorkflowStatusSummary {
  return {
    locApp: draftIsAmendment(locApp) ? null : getAsyncWorkflowState(locApp),
    loc: draftIsPresentation(loc) ? null : getAsyncWorkflowState(loc),
    amendments: getAsyncWorkflowStateList(amendments),
    presentations: getAsyncWorkflowStateList(presentations)
  };
}

export function getFullPendingAsyncStates(
  state: LOCApplicationAggregated
): FullAsyncWorkflowStatusSummary {
  return consolidateInterimStatus(
    locStateLatest(state.locList),
    state.locApp,
    state.locAmend,
    state.dpList
  );
}

export function hasPendingLocOrLocAppAsyncState(
  state: FullAsyncWorkflowStatusSummary
): boolean {
  return (state.loc?.pending || state.locApp?.pending) ?? false;
}

export function hasFailedLocOrLocAppAsyncState(
  state: FullAsyncWorkflowStatusSummary
): boolean {
  return (state.loc?.failed || state.locApp?.failed) ?? false;
}

export function hasPendingAmendAsyncState(
  state?: FullAsyncWorkflowStatusSummary
): boolean {
  return state?.amendments?.some(asyncState => asyncState.pending) || false;
}

export function hasFailedAmendAsyncState(
  state?: FullAsyncWorkflowStatusSummary
): boolean {
  return state?.amendments?.some(asyncState => asyncState.failed) || false;
}

export function hasPendingDPAsyncState(
  state?: FullAsyncWorkflowStatusSummary
): boolean {
  return state?.presentations?.some(asyncState => asyncState.pending) || false;
}

export function hasFailedDPAsyncState(
  state?: FullAsyncWorkflowStatusSummary
): boolean {
  return state?.presentations?.some(asyncState => asyncState.failed) || false;
}

export function hasPendingAsyncState(
  asyncWorkflowStatus: FullAsyncWorkflowStatusSummary
): boolean {
  return (
    asyncWorkflowStatus.locApp?.pending ||
    asyncWorkflowStatus.loc?.pending ||
    hasPendingAmendAsyncState(asyncWorkflowStatus) ||
    asyncWorkflowStatus.presentations?.some(asyncState => asyncState.pending) ||
    false
  );
}

export function mapAsyncStateByUUID(
  list?: AsynWorkflowStatusSummary[] | null
): { [uuid: string]: AsynWorkflowStatusSummary } {
  return (
    list?.reduce(
      (map, state) => (state.uuid ? { ...map, [state.uuid]: state } : map),
      {}
    ) ?? {}
  );
}

export function countFailedAmendment(state?: FullAsyncWorkflowStatusSummary) {
  return state?.amendments?.reduce(
    (count, asyncState) => (asyncState.failed ? count + 1 : count),
    0
  );
}
