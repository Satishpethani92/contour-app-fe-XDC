import React from 'react';
import { Text } from '@contour/ui-templates/components';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { getIdentityDisplayNamefromMembershipSnapshot } from 'src/appv2/features/LetterOfCredit/api/transform';
import { latestLocOrLocAppSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { Message, GeneralMessageState } from 'src/types';
import { useAppI18nContext } from '../../../../../../i18n';

export const DisplayLcCancellationMessage = ({
  message
}: {
  message: Message<GeneralMessageState>;
}) => {
  const t = useAppI18nContext();
  const latestLoc = useSelector(latestLocOrLocAppSelector);
  const messageTitle = useMemo(() => {
    const authorName = getIdentityDisplayNamefromMembershipSnapshot(
      latestLoc,
      message.UIMessageData.author
    );
    const defaultActionContext = message.isInitialRequestMessage && 'initiated';
    const partyResponseContext = message.UIMessageData.acceptCancellation
      ? 'approved'
      : 'rejected';
    return t('messageType:cancellation', {
      context: 'internalMessage',
      action: t('messageType:cancellation', {
        context: defaultActionContext || partyResponseContext
      }),
      authorName: authorName
    });
  }, [
    latestLoc,
    message.UIMessageData.acceptCancellation,
    message.UIMessageData.author,
    message.isInitialRequestMessage,
    t
  ]);

  return (
    <>
      <Text> {messageTitle} </Text>
      {message.isInitialRequestMessage && (
        <Text style={{ whiteSpace: 'pre-wrap' }} wordBreak="break-word">
          {message.UIMessageData.body}
        </Text>
      )}
    </>
  );
};
