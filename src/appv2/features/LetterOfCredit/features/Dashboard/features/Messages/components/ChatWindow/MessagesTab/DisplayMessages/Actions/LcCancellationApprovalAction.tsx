import React from 'react';
import { OneHeading } from '@contour/ui-templates';
import { Box, Text, toast } from '@contour/ui-templates/components';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { getIdentityDisplayNamefromMembershipSnapshot } from 'src/appv2/features/LetterOfCredit/api/transform';
import { latestLocOrLocAppSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { isBNOCacheExpiredSelector } from 'src/appv2/modules/app';
import { currentIdentityDisplayNameSelector } from 'src/appv2/modules/identity';
import { replyToLcCancellationRequest } from 'src/appv2/services';
import { useAppDispatch } from 'src/store';
import { useThread } from '../../../../../hooks';
import { useAppI18nContext } from '../../../../../i18n';
import {
  fetchAllTypesOfMessages,
  setIsChatWindowLoading
} from '../../../../../redux';
import ActionsModal from '../../../../ActionsModal';
import { MessageContainerCard } from '../MessageContainerCard';
import { DraftWorkflowStatus } from 'src/types';

const LcCancellationActionBtns = ({
  selectedThreadId
}: {
  selectedThreadId: string;
}) => {
  const t = useAppI18nContext();
  const [dispatch] = useAppDispatch();
  const { selectedThread } = useThread(selectedThreadId);
  const isExpired = useSelector(isBNOCacheExpiredSelector);
  if (!selectedThread) return null;

  return (
    <Box gap="small" direction="row">
      <ActionsModal
        title={t('lcCancellationModal:accept', { context: 'title' })}
        subtitle={t('lcCancellationModal:accept', { context: 'subtitle' })}
        triggerProps={{
          primary: true,
          label: t('actions', { context: 'acceptLcCancellationRequest' }),
          size: 'small',
          disabled: isExpired
        }}
        actionProps={{
          color: 'brand',
          label: t('actions', { context: 'draftSendMessage' }),
          onClick: () => {
            dispatch(setIsChatWindowLoading(true));
            const request = {
              args: {
                subject: selectedThread.firstMessage.UIMessageData.subject,
                acceptCancellation: true
              }
            };
            replyToLcCancellationRequest(selectedThreadId, request)
              .then(() => {
                toast.success({
                  title: t('sendMessageToast', {
                    context: 'success'
                  })
                });
                dispatch(fetchAllTypesOfMessages());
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
        title={t('lcCancellationModal:reject', { context: 'title' })}
        subtitle={t('lcCancellationModal:reject', { context: 'subtitle' })}
        triggerProps={{
          size: 'small',
          secondary: true,
          label: t('actions', { context: 'rejectLcCancellationRequest' }),
          disabled: isExpired
        }}
        actionProps={{
          label: t('actions', { context: 'draftSendMessage' }),
          onClick: () => {
            dispatch(setIsChatWindowLoading(true));
            const request = {
              args: {
                subject: selectedThread.firstMessage.UIMessageData.subject,
                acceptCancellation: false
              }
            };
            replyToLcCancellationRequest(selectedThreadId, request)
              .then(() => {
                toast.success({
                  title: t('sendMessageToast', {
                    context: 'success'
                  })
                });
                dispatch(fetchAllTypesOfMessages());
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
    </Box>
  );
};

export const LcCancellationApprovalAction = ({
  selectedThreadId
}: {
  selectedThreadId: string;
}) => {
  const currentIdentityDisplayname = useSelector(
    currentIdentityDisplayNameSelector
  );
  const latestLoc = useSelector(latestLocOrLocAppSelector);
  const t = useAppI18nContext();
  const { getInitialRequestMessage } = useThread(selectedThreadId);

  const requestedByAuthorName = useMemo(() => {
    const requestMessage = getInitialRequestMessage();
    return (
      requestMessage &&
      getIdentityDisplayNamefromMembershipSnapshot(
        latestLoc,
        requestMessage.UIMessageData.author
      )
    );
  }, [getInitialRequestMessage, latestLoc]);

  return (
    <MessageContainerCard draftWorkflowStatus={DraftWorkflowStatus.InProgress}>
      <Text weight={600} color="slateGrey">
        {currentIdentityDisplayname}
      </Text>

      <Box direction="column">
        {requestedByAuthorName && (
          <Text color="slateGrey">
            {t('messageType:cancellation', {
              context: 'requestBody',
              authorName: requestedByAuthorName
            })}
          </Text>
        )}

        <Box
          margin={{ top: 'medium' }}
          background="white"
          round="xsmall"
          pad="large"
        >
          <OneHeading level={3} margin={{ bottom: 'large' }}>
            {t('messageType:cancellation', {
              context: 'requestTitle'
            })}
          </OneHeading>
          <LcCancellationActionBtns selectedThreadId={selectedThreadId} />
        </Box>
      </Box>
    </MessageContainerCard>
  );
};
