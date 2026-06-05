import React from 'react';
import { OneHeading } from '@contour/ui-templates';
import { Alert, Box, Button, toast } from '@contour/ui-templates/components';
import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import { GeneralMessageState, Message, MessageTypeState } from 'src/types';
import { isEmpty } from 'src/appv2/utils/validation';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import { Field, FormFieldType } from 'src/appv2/components/Form';
import { useDraftActions } from 'src/appv2/features/LetterOfCredit/hooks';
import {
  useMessageAlerts,
  useThread
} from 'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages/hooks';
import { useAppI18nContext } from 'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages/i18n';
import {
  fetchAllTypesOfMessages,
  selectedThreadIdSelector,
  setComposeMessage,
  setEditMode,
  setIsChatWindowLoading
} from 'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages/redux';
import ActionsModal from 'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages/components/ActionsModal';

const ReturnedActionButtons = ({
  message
}: {
  message: Message<GeneralMessageState>;
}) => {
  const t = useAppI18nContext();
  const [bnoIsUnreachable] = useBNOCacheAlert();
  const selectedThreadId = useSelector(selectedThreadIdSelector);
  const { selectedThread } = useThread(selectedThreadId);

  const [dispatch] = useAppDispatch();
  const {
    actions: { deleteDraft, updateDraft }
  } = useDraftActions(message.message, message.currentApprovers);

  const showEditActionBtn = useMemo(
    () =>
      message.messageType !== MessageTypeState.LC_CANCELLATION_MESSAGE_STATE ||
      (message.messageType === MessageTypeState.LC_CANCELLATION_MESSAGE_STATE &&
        message.isInitialRequestMessage),
    [message.isInitialRequestMessage, message.messageType]
  );

  if (!deleteDraft || !updateDraft || !selectedThread) return null;

  return (
    <Box gap="small" direction="row">
      {showEditActionBtn && (
        <Button
          size="small"
          primary
          label="Edit message"
          disabled={bnoIsUnreachable}
          onClick={() => {
            dispatch(setIsChatWindowLoading(true));
            dispatch(
              setComposeMessage({
                versionType: selectedThread.dcVersion,
                dpLinId: selectedThread.threadDpLinearId,
                dpLocRef:
                  selectedThread.firstMessage.UIMessageData.props?.lcRef,
                draftMessage: message
              })
            );
            dispatch(
              setEditMode(
                message.isInitialRequestMessage
                  ? { fromForm: true }
                  : { fromReply: true }
              )
            );
            dispatch(setIsChatWindowLoading(false));
          }}
        />
      )}

      <ActionsModal
        title={t('discardModal', { context: 'title' })}
        subtitle={t('discardModal', { context: 'subtitle2' })}
        triggerProps={{
          size: 'small',
          secondary: true,
          label: t('actions', { context: 'discard' })
        }}
        actionProps={{
          color: 'red',
          label: t('createMessageActionsBtn', { context: 'discard' }),
          onClick: () => {
            dispatch(setIsChatWindowLoading(true));
            deleteDraft()
              .then(async () => {
                toast.success({
                  title: t('discardMessageToast', { context: 'success' })
                });
                await dispatch(fetchAllTypesOfMessages());
              })
              .catch(() =>
                toast.error({
                  title: t('discardMessageToast', { context: 'error' })
                })
              )
              .finally(() => dispatch(setIsChatWindowLoading(false)));
          }
        }}
      />
    </Box>
  );
};

const ApprovalActionButtons = ({
  message
}: {
  message: Message<GeneralMessageState>;
}) => {
  const [returnComment, setReturnComment] = useState('');
  const t = useAppI18nContext();
  const {
    actions: { approveDraft, rejectDraft },
    isApproverAction
  } = useDraftActions(message.message, message.currentApprovers);
  const [dispatch] = useAppDispatch();

  const approveDraftLabelContext = useMemo(
    () => (isApproverAction ? 'draftSendMessage' : 'draftSendInternal'),
    [isApproverAction]
  );

  if (!approveDraft || !rejectDraft) return null;

  return (
    <Box gap="small" direction="row">
      <ActionsModal
        title={t('sendModal', { context: 'title' })}
        subtitle={t('sendModal', { context: 'subtitle' })}
        triggerProps={{
          primary: true,
          label: t('actions', { context: approveDraftLabelContext }),
          size: 'small'
        }}
        actionProps={{
          color: 'brand',
          label: t('actions', { context: approveDraftLabelContext }),
          onClick: () => {
            dispatch(setIsChatWindowLoading(true));
            approveDraft()
              .then(async () => {
                toast.success({
                  title: t('sendMessageToast', {
                    context: isApproverAction ? 'success' : 'successApproval'
                  })
                });
                await dispatch(fetchAllTypesOfMessages());
              })
              .catch(() =>
                toast.error({
                  title: t('sendMessageToast', { context: 'error' })
                })
              )
              .finally(() => dispatch(setIsChatWindowLoading(false)));
          }
        }}
      />

      <ActionsModal
        title={t('returnModal', { context: 'title' })}
        subtitle={t('returnModal', { context: 'subtitle' })}
        triggerProps={{
          size: 'small',
          secondary: true,
          label: t('returnModal', { context: 'triggerBtn' })
        }}
        actionProps={{
          label: t('returnModal', { context: 'actionBtn' }),
          onClick: () => {
            dispatch(setIsChatWindowLoading(true));
            rejectDraft(!isEmpty(returnComment) ? returnComment : undefined)
              .then(async () => {
                toast.success({
                  title: t('returnMessage', {
                    context: 'success'
                  })
                });
                await dispatch(fetchAllTypesOfMessages());
              })
              .catch(() =>
                toast.error({
                  title: t('returnMessage', { context: 'error' })
                })
              )
              .finally(() => dispatch(setIsChatWindowLoading(false)));
          },
          onClose: () => setReturnComment('')
        }}
      >
        <Field
          input={{
            name: 'comments',
            label: t('returnModal', { context: 'returnReasonText' }),
            type: FormFieldType.TextArea,
            value: returnComment,
            onChange: (comment: string) => {
              setReturnComment(comment);
            },
            config: {
              maxLength: 1000
            }
          }}
          margin="none"
        />
      </ActionsModal>
    </Box>
  );
};

export const DraftActions = ({
  message
}: {
  message: Message<GeneralMessageState>;
}) => {
  const { hasAction } = useDraftActions(
    message.message,
    message.currentApprovers
  );
  const alerts = useMessageAlerts(message.draftData, hasAction);
  const t = useAppI18nContext();
  if (!hasAction && alerts)
    return (
      <Box margin={{ top: 'medium' }}>{alerts && <Alert {...alerts} />}</Box>
    );
  if (hasAction)
    return (
      <Box
        margin={{ top: 'medium' }}
        background="white"
        round="xsmall"
        pad="large"
      >
        <OneHeading level={3} margin={{ bottom: 'large' }}>
          {t('actions', {
            context: 'draftTitle'
          })}
        </OneHeading>
        {alerts && (
          <Box margin={{ bottom: 'medium' }}>
            <Alert {...alerts} />
          </Box>
        )}
        <ReturnedActionButtons message={message} />
        <ApprovalActionButtons message={message} />
      </Box>
    );
  return null;
};
