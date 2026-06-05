/* eslint-disable @typescript-eslint/ban-types */
import { userService } from 'src/app/services/user.service';
import {
  StateObject,
  DataWrapper,
  AsynWorkflowStatusSummary,
  FlowPresentation,
  DraftStatus,
  DraftStatusI18N,
  BusinessAccess,
  DraftActionArguments,
  DraftActionArgumentsState,
  StateType,
  DraftConsumeType,
  FlowApplicationDraft,
  AsyncWorkflowStatus,
  LOCApplicationAggregated
} from 'src/types';
import { objectValues } from 'src/appv2/utils/object';
import { isAmendmentFlow } from './flow';

export const draft = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>
) => state?.drafts?.[0] ?? null;

export const draftData = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>
) => draft(state)?._data;

export const draftDataLinearId = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>
) =>
  draft(state)?._data?.linearId?.id ||
  draft(state)?._data?.amendmentId?.id ||
  draft(state)?._data?.appLinId?.id;

export const draftAction = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>
) => draft(state)?.action;

export const draftActionArguments = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>
) => draft(state)?.action.args;

export const draftId = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>
) => draft(state)?.action.id;

export const draftActionFlow = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>
) => draft(state)?.action.flow;

export const draftActionNext = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>
) => draft(state)?.action.nextBusinessAction;

export const draftNextAction = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: LOCApplicationAggregated,
  lcState: DataWrapper<T, D, DA>
) => {
  const linearId = draftDataLinearId(lcState);
  const { currentApprovers } = state;
  const amendmentApprover =
    currentApprovers?.amendmentApproverList?.[linearId as string];
  const presentationApprover =
    currentApprovers?.presentationApproverList?.[linearId as string];
  if (
    currentApprovers?.dcApproverStep?.stepNumber === 1 ||
    amendmentApprover?.stepNumber === 1 ||
    presentationApprover?.stepNumber === 1
  ) {
    return BusinessAccess.CREATE;
  }

  if (
    currentApprovers?.dcApproverStep?.lastApproval ||
    amendmentApprover?.lastApproval ||
    presentationApprover?.lastApproval
  ) {
    return BusinessAccess.APPROVE;
  }

  if (
    (currentApprovers?.dcApproverStep?.stepNumber > 1 &&
      !currentApprovers?.dcApproverStep?.lastApproval) ||
    (amendmentApprover?.stepNumber > 1 && !amendmentApprover?.lastApproval) ||
    (presentationApprover?.stepNumber > 1 &&
      !presentationApprover?.lastApproval)
  ) {
    return BusinessAccess.CHECK;
  }

  return null;
};

export const draftStateId = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>
) =>
  state?._type === StateType.LOCAmendmentState
    ? draftData(state)?.amendmentId?.id
    : draftData(state)?.linearId?.id;

export const draftProperties = <T extends StateObject, D extends {} = {}>(
  state: DataWrapper<T, D>
) =>
  draftActionArguments(state)?.props ??
  draftActionArguments(state)?.waiverProps ??
  draftData(state)?.props;

export const draftEndorsement = (state: any, lcState?: any) => {
  const currentApprovers = state.currentApprovers;
  const linearId = draftDataLinearId(lcState);
  const stepNumber =
    (currentApprovers?.amendmentApproverList &&
      currentApprovers?.amendmentApproverList[linearId as string]
        ?.stepNumber) ||
    (currentApprovers?.presentationApproverList &&
      currentApprovers?.presentationApproverList[linearId as string]
        ?.stepNumber);
  if (state) {
    return {
      maker: stepNumber === 1,
      checker: stepNumber > 1,
      approvers: stepNumber > 1
    };
  } else {
    return {
      maker: false,
      checker: false,
      approvers: false
    };
  }
};

export const draftStatus = (state: any, lcState?: any) => {
  const endorsement = draftEndorsement(state, lcState);
  if (endorsement?.maker) {
    return DraftStatus.EDIT;
  }
  if (endorsement?.checker) {
    return DraftStatus.VERIFY;
  }
  if (endorsement?.approvers) {
    return DraftStatus.APPROVE;
  }

  return null;
};

export const draftHasAction = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>,
  userScopedId?: string
): boolean => {
  const activeDraft = draft(state);
  const validateBy = activeDraft && activeDraft.action.validatedBy;
  if (!validateBy) {
    return false;
  }

  // User who has made decision cannot verify anymore
  const { maker, checker, approvers } = validateBy;
  if (
    [maker, checker, ...approvers].some(
      id => id === (userScopedId ?? userService.scopedId)
    )
  ) {
    return false;
  }

  const myDraftStatus = draftStatus(state);

  switch (myDraftStatus) {
    case DraftStatus.EDIT:
      return userService.isMaker();
    case DraftStatus.VERIFY:
      return userService.isChecker();
    case DraftStatus.APPROVE:
      return userService.isApprover();
    default:
      return false;
  }
};

export const draftLastUpdatedTime = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>
) => {
  const activeDraft = draft(state);
  return activeDraft && activeDraft.action.lastChangedTime;
};

export const draftActionComments = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>
) => draft(state)?.action.draftComments;

export const draftAsyncStatus = <T extends StateObject>(
  state: DataWrapper<T>
): AsynWorkflowStatusSummary | null => {
  const draftState = state && draft(state);
  if (!draftState) return null;
  const failed = draftState.consumeType === DraftConsumeType.FAILED;
  const pending =
    !failed &&
    draftState.canNowExecute &&
    Boolean(draftState.executionReferenceId) &&
    !draftState.transactionId;
  return (
    draftState && {
      failed,
      pending,
      status: pending
        ? AsyncWorkflowStatus.PENDING
        : failed
        ? AsyncWorkflowStatus.FAILED
        : null,
      draftId: draftState.action.id,
      recordedAt: draftState.recordedAt
    }
  );
};

export const draftIsCancellation = <T extends StateObject>(
  state: DataWrapper<T>
) => {
  const flow = draftActionFlow(state);
  return flow ? flow === FlowApplicationDraft.LOC_CANCEL : false;
};

export const draftIsRequestConfirmation = <T extends StateObject>(
  state: DataWrapper<T>
): boolean => {
  const flow = draftActionFlow(state);
  return flow
    ? [
        FlowApplicationDraft.LOC_REQUEST_CONFIRMATION,
        FlowApplicationDraft.LOC_APPROVE_CONFIRMATION,
        FlowApplicationDraft.LOC_REJECT_CONFIRMATION
      ].some(rFlow => rFlow === flow)
    : false;
};

export const draftIsPresentation = <T extends StateObject>(
  state: DataWrapper<T>
) => {
  const flow = draftActionFlow(state);
  const presentationFlows = objectValues(FlowPresentation);
  // Fallback to check "/dp/" path,
  // its un-reliable but safety net for new DP flow unknown to FE.
  return flow
    ? presentationFlows.some(pFlow => pFlow === flow) || flow.includes('/dp/')
    : false;
};

export const draftIsAmendment = <T extends StateObject>(
  state: DataWrapper<T>
) => {
  const flow = draftActionFlow(state);
  return isAmendmentFlow(flow);
};

export const draftStatusByAction = <T extends StateObject>(
  state: DataWrapper<T>
) => {
  const status = draftStatus(state);
  const hasAction = draftHasAction(state);

  if (hasAction) {
    return status;
  }
  return DraftStatus.VIEW;
};

export const draftHasSufficientEndorsement = <T extends StateObject>(
  state: DataWrapper<T>
): boolean | undefined => {
  const endorsement = draftEndorsement(state) as any;
  return endorsement?.maker && endorsement?.checker && endorsement?.approvers;
};

export const translatedDraftStatus = <T extends StateObject>(
  state: DataWrapper<T>
): string => {
  const status = draftStatus(state);

  if (!status) {
    return 'common.text.draftError';
  }

  return DraftStatusI18N[status];
};

export const draftIsExecuted = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>
) => {
  const draftState = state && draft(state);
  return (
    draftState?.consumed && draftState.consumeType === DraftConsumeType.EXECUTE
  );
};

export const draftIsReturned = (
  state: LOCApplicationAggregated,
  lcState?: any
) => {
  const nextAction = draftNextAction(state, lcState);
  return nextAction ? nextAction === BusinessAccess.CREATE : false;
};

export const draftReturnComment = (
  state: LOCApplicationAggregated,
  lcState?: any
) => {
  const isReturn = draftIsReturned(state, lcState);
  return isReturn ? draftActionComments(lcState)?.slice(-1)[0] : undefined;
};

export const draftActionArgs = <
  T extends StateObject,
  D extends {} = {},
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: DataWrapper<T, D, DA>
) => {
  return draft(state)?.action.args;
};
