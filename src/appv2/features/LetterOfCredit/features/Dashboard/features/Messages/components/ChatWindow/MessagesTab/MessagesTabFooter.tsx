import React from 'react';
import {
  Alert,
  AlertType,
  Box,
  FormField,
  toast
} from '@contour/ui-templates/components';
import { Close, Send } from '@contour/ui-templates/icons';

import { AttachFile } from '@contour/ui-templates/icons';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import FileButton from 'src/appv2/components/FileButton';
import { formatFileSize, MimeType } from 'src/appv2/utils/file';
import { TextArea } from 'src/appv2/components/Form';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import { useAppDispatch } from 'src/store';
import { Nullable, Product, ProductType, UniqueIdentifier } from 'src/types';
import useAttachment, { AttachmentUI } from '../../../hooks/useAttachment';
import useSendMessageLabel from '../../../hooks/useSendMessageLabel';
import { useAppI18nContext } from '../../../i18n';
import {
  composeDraftMessageSelector,
  fetchAllTypesOfMessages,
  isEditingDraftMessageFromReplySelector,
  replyMessageIntoThread,
  resetComposeMessage,
  setEditMode
} from '../../../redux';
import ActionsModal from '../../ActionsModal';
import AttachmentCard from '../../CreateMessage/Attachments/AttachmentCard';
import { useLocation } from 'react-router-dom';

const MessagesTabFooter = ({
  threadId,
  messageSubject
}: {
  threadId: UniqueIdentifier;
  messageSubject: string;
}) => {
  const location = useLocation();

  const [bnoIsUnreachable] = useBNOCacheAlert();
  const t = useAppI18nContext();
  const isEditingMessage = useSelector(isEditingDraftMessageFromReplySelector);
  const draftMessage = useSelector(composeDraftMessageSelector);
  const [message, setMessage] = useState('');
  const [messageIncompleteError, setMessageIncompleteError] = useState(false);
  const [sendLabel, sendToast] = useSendMessageLabel();
  const [dispatch, pending] = useAppDispatch();

  const {
    add,
    fileSizeError,
    reset: [resetFileSizeError, resetAttachments],
    attachments,
    remove,
    uploadAttachments,
    uploadingAttachment
  } = useAttachment(draftMessage?.attachmentsToUI);
  const queryParams = new URLSearchParams(location.search);
  const productAccess =
    (queryParams.get('type') as ProductType) ?? Product.DC_IMPORT;

  useEffect(() => {
    setMessage(
      draftMessage && isEditingMessage ? draftMessage.UIMessageData.body : ''
    );
  }, [draftMessage, isEditingMessage]);

  useEffect(() => {
    if (message.length > 0 && messageIncompleteError)
      setMessageIncompleteError(false);
  }, [message, messageIncompleteError]);

  const handleAttach = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      try {
        const files: File[] = Array.from(event.target.files || []);

        if (!files.length) {
          throw new Error(t('alert:fileUploadRetry'));
        }
        add(files);
      } catch (e) {
        toast.error({ title: (e as Error).message });
      }
    },
    [add, t]
  );

  return (
    <Box
      flex
      direction="row"
      border="top"
      align="center"
      pad={{ top: 'small' }}
      margin={{ top: 'small' }}
    >
      <FileButton
        plain
        icon={<AttachFile color="steelGrey" />}
        onTrigger={(element: Nullable<HTMLInputElement>) => {
          element?.click();
        }}
        onChange={handleAttach}
        accept={MimeType.Pdf}
        multiple={true}
        disabled={bnoIsUnreachable || pending || uploadingAttachment}
      />
      <Box direction="column" margin={{ horizontal: 'small' }} fill flex>
        {(messageIncompleteError || fileSizeError.value) && (
          <Box fill="horizontal">
            <Alert
              margin={{ bottom: 'xsmall' }}
              dismissable={fileSizeError.value}
              onDismiss={resetFileSizeError}
              type={AlertType.Warning}
              message={
                messageIncompleteError
                  ? t('compose', { context: 'noMessageContentError' })
                  : fileSizeError.error
              }
            />
          </Box>
        )}
        <FormField
          focusIndicator
          contentProps={{ background: 'fogGrey', direction: 'column' }}
          margin="none"
        >
          <TextArea
            disabled={bnoIsUnreachable || pending || uploadingAttachment}
            value={message}
            onChange={v => setMessage(v as string)}
            placeholder={t('message_placeholder')}
            focusIndicator={false}
          />
          <Box flex direction="row" wrap pad={{ horizontal: 'xsmall' }}>
            {attachments.map((item: AttachmentUI) => (
              <AttachmentCard
                key={item.name}
                fileName={item.name}
                size={formatFileSize(item.file?.size ?? item.size ?? 0)}
                error={item.error}
                onRemove={() => remove(item)}
                disabled={bnoIsUnreachable || pending || uploadingAttachment}
                cardBoxProps={{
                  margin: 'xsmall',
                  flex: { grow: 1, shrink: 0 },
                  basis: '40%'
                }}
              />
            ))}
          </Box>
        </FormField>
      </Box>
      <Box
        fill={isEditingMessage && 'vertical'}
        direction="column"
        justify="between"
      >
        <ActionsModal
          loading={pending || uploadingAttachment}
          title={t('sendModal', { context: 'title' })}
          subtitle={t('sendModal', { context: 'subtitle' })}
          triggerProps={{
            icon: <Send />,
            disabled: bnoIsUnreachable,
            plain: true,
            onClick: action => {
              if (message.length < 1) {
                fileSizeError.value && resetFileSizeError();
                setMessageIncompleteError(true);
                return;
              }
              action();
            }
          }}
          actionProps={{
            color: 'brand',
            label: sendLabel,
            onClick: async () => {
              try {
                const { data, error } = await uploadAttachments();
                if (error) {
                  toast.error({
                    title: t('sendMessageToast', {
                      context: 'error'
                    })
                  });
                  return;
                }

                await dispatch(
                  replyMessageIntoThread({
                    data: {
                      subject: messageSubject,
                      body: message,
                      attachments: data,
                      skipApprovalProcess: false,
                      productAccess
                    },
                    threadId: threadId.id
                  })
                );
                dispatch(resetComposeMessage());
                await dispatch(fetchAllTypesOfMessages());
                setMessage('');
                resetAttachments();
                toast.success({
                  title: sendToast
                });
              } catch {
                toast.error({
                  title: t('sendMessageToast', {
                    context: 'error'
                  })
                });
              }
            }
          }}
        />
        {isEditingMessage && !pending && !uploadingAttachment && (
          <ActionsModal
            loading={pending}
            title={t('cancelModal', { context: 'title' })}
            subtitle={t('cancelModal', { context: 'subtitle' })}
            triggerProps={{
              icon: <Close />,
              plain: true
            }}
            actionProps={{
              color: 'brand',
              label: t('cancelModal', { context: 'confirmBtn' }),
              onClick: async () => {
                dispatch(setEditMode({ fromReply: false }));
                setMessage('');
                dispatch(resetComposeMessage());
                resetAttachments();
                resetFileSizeError();
              }
            }}
          />
        )}
      </Box>
    </Box>
  );
};

export default MessagesTabFooter;
