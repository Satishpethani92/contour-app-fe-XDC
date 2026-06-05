import { useMemo, useState } from 'react';
import { DraftActionInfo, useDraftActions } from '../../../hooks';
import useLinearState from './useLinearState';

type UseFormDraftActionsReturned = DraftActionInfo['actions'] & {
  isApproverAction: DraftActionInfo['isApproverAction'];
  hasDraftAction: DraftActionInfo['hasAction'];
  pending: boolean;
};

export default (): UseFormDraftActionsReturned => {
  const { linearState, cancelState } = useLinearState();
  const {
    actions: {
      approveDraft,
      rejectDraft,
      deleteDraft,
      updateDraft,
      uploadDraftAttachements
    },
    isApproverAction,
    hasAction
  } = useDraftActions(cancelState ?? linearState);
  const [pending, setPending] = useState(false);

  return useMemo(
    () => ({
      approveDraft: approveDraft
        ? comment => {
            setPending(true);
            return approveDraft(comment).finally(() => {
              setPending(false);
            });
          }
        : undefined,
      rejectDraft: rejectDraft
        ? comment => {
            setPending(true);
            return rejectDraft(comment).finally(() => {
              setPending(false);
            });
          }
        : undefined,
      deleteDraft: deleteDraft
        ? () => {
            setPending(true);
            return deleteDraft().finally(() => {
              setPending(false);
            });
          }
        : undefined,
      updateDraft: updateDraft
        ? (data, comment) => {
            setPending(true);
            return updateDraft(data, comment).finally(() => {
              setPending(false);
            });
          }
        : undefined,
      uploadDraftAttachements: uploadDraftAttachements
        ? files => {
            setPending(true);
            return uploadDraftAttachements(files).finally(() => {
              setPending(false);
            });
          }
        : undefined,
      hasDraftAction: hasAction,
      isApproverAction,
      pending
    }),
    [
      approveDraft,
      rejectDraft,
      deleteDraft,
      updateDraft,
      uploadDraftAttachements,
      hasAction,
      isApproverAction,
      pending
    ]
  );
};
