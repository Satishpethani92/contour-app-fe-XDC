import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  userCurrentSelector,
  userBusinessActionSelector
} from 'src/appv2/modules/user';
import { uploadFiles } from 'src/appv2/services';
import {
  respondToDraftApprove,
  respondToDraftReject,
  updateDraft,
  deleteDraft,
  handleAsyncWorkflow
} from 'src/appv2/services/draft';
import { fileFormData } from 'src/appv2/utils/file';
import { draft, draftDataLinearId } from 'src/appv2/utils/api/draft';
import {
  Attachment,
  BackendApiException,
  BusinessAccess,
  CurrentApproverState,
  DataWrapper,
  DraftActionArguments,
  DraftActionArgumentsState,
  Nullable,
  StateObject,
  WorkflowResultPayload
} from 'src/types';
import { locCurrentApproversSelector } from '../redux';
import DraftUtils from 'src/appv2/utils/DraftUtils';

export type DraftActionInfo = {
  isApproverAction: boolean;
  pendingOtherApprovers: boolean;
  hasAction: boolean;
  actions: Partial<{
    approveDraft: (comment?: string) => Promise<WorkflowResultPayload>;
    deleteDraft: () => Promise<BackendApiException>;
    rejectDraft: (comment?: string) => Promise<WorkflowResultPayload>;
    updateDraft: <T>(
      data: T,
      comment?: string
    ) => Promise<WorkflowResultPayload>;
    uploadDraftAttachements: (files: File[]) => Promise<Attachment[]>;
  }>;
};

export const useDraftActions = <
  T extends StateObject,
  DA extends DraftActionArgumentsState = DraftActionArguments
>(
  state: Nullable<DataWrapper<T, object, DA>>,
  messageCurrentApprovers?: CurrentApproverState
): DraftActionInfo => {
  const stateDraft = state && draft(state);
  const linearId = state && draftDataLinearId(state);
  const validLinearId = linearId || '';
  const { approver } = useSelector(userBusinessActionSelector);
  const userScopedId = useSelector(userCurrentSelector)?.scopedId;
  // const userHasAction = state ? draftHasAction(state, userScopedId) : false
  const currentUser = useSelector(userCurrentSelector);
  const currentApprovers = useSelector(locCurrentApproversSelector);
  const userHasAction = state
    ? messageCurrentApprovers
      ? DraftUtils.hasP2pDraftAction(
          messageCurrentApprovers,
          currentUser,
          linearId as string
        )
      : DraftUtils.hasDraftAction(
          currentApprovers,
          currentUser,
          linearId as string
        )
    : false;
  const nextBusinessAction = stateDraft?.action.nextBusinessAction;

  const isDcLastApproval =
    messageCurrentApprovers?.dcApproverStep?.lastApproval ??
    currentApprovers?.dcApproverStep?.lastApproval;

  const isAmendmentLastApproval =
    messageCurrentApprovers?.amendmentApproverList?.lastApproval ??
    (currentApprovers?.amendmentApproverList &&
      currentApprovers?.amendmentApproverList[linearId as string]
        ?.lastApproval);

  const isPresentationLastApproval =
    messageCurrentApprovers?.presentationApproverList?.lastApproval ??
    (currentApprovers?.presentationApproverList &&
      currentApprovers?.presentationApproverList[linearId as string]
        ?.lastApproval);

  const stepNumber =
    (messageCurrentApprovers?.dcApproverStep?.stepNumber ??
      currentApprovers?.dcApproverStep?.stepNumber) ||
    (messageCurrentApprovers?.amendmentApproverList?.stepNumber ??
      (currentApprovers?.amendmentApproverList &&
        currentApprovers?.amendmentApproverList[linearId as string]
          ?.stepNumber)) ||
    (messageCurrentApprovers?.presentationApproverList?.stepNumber ??
      (currentApprovers?.presentationApproverList &&
        currentApprovers?.presentationApproverList[linearId as string]
          ?.stepNumber));
  // User action will automatically be approved
  // @todo check whether user has approver role should be sufficient?
  const isApproverAction =
    (approver && isDcLastApproval) ||
    isPresentationLastApproval ||
    isAmendmentLastApproval;

  // User has approved, awaiting addition approvals
  const pendingOtherApprovers = useMemo(
    () =>
      !!stateDraft &&
      !!userScopedId &&
      isApproverAction &&
      nextBusinessAction === BusinessAccess.APPROVE &&
      stateDraft.action.validatedBy.approvers.includes(userScopedId),
    [nextBusinessAction, stateDraft, isApproverAction, userScopedId]
  );
  return useMemo(() => {
    const isReturnedDraft = stepNumber === 1 ?? false;
    const info: DraftActionInfo = {
      isApproverAction,
      pendingOtherApprovers,
      hasAction: userHasAction,
      actions: {}
    };
    if (stateDraft && userHasAction) {
      info.actions = isReturnedDraft
        ? {
            updateDraft: (data, comment?) =>
              updateDraft(stateDraft.action.id, {
                args: data,
                draftComment: comment ? { comment } : undefined
              }).then(workflowState => handleAsyncWorkflow(workflowState)),
            deleteDraft: () => deleteDraft(stateDraft?.action.id),
            uploadDraftAttachements: files =>
              Promise.all(
                files.map(file =>
                  uploadFiles(fileFormData(file)).then(
                    hash => ({ id: hash, name: file.name } as Attachment)
                  )
                )
              )
          }
        : {
            approveDraft: (comment?: string) =>
              stateDraft &&
              respondToDraftApprove(validLinearId, {
                comment
              }).then(result => handleAsyncWorkflow(result)),
            rejectDraft: (comment?: string) =>
              stateDraft &&
              respondToDraftReject(validLinearId, {
                comment,
                reject: true
              }).then(result => handleAsyncWorkflow(result))
          };
    }
    return info;
  }, [
    isApproverAction,
    pendingOtherApprovers,
    stateDraft,
    userHasAction,
    validLinearId,
    stepNumber
  ]);
};
