import React from 'react';
import { Box, Grid, Text } from '@contour/ui-templates/components';
import { useMemo } from 'react';
import { ThreadsToUI } from 'src/types';
import { getFormattedUtcDateFromToday } from 'src/appv2/utils/moment';
import { getIdentity } from 'src/appv2/services';
import { useAppI18nContext } from '../../i18n';
import { AttachFile } from '@contour/ui-templates/icons';
import ThreadItemSubject from './ThreadItemSubject';
import { useDraftActions } from 'src/appv2/features/LetterOfCredit/hooks';
import { getIdentityDisplayNamefromMembershipSnapshot } from 'src/appv2/features/LetterOfCredit/api/transform';
import { useSelector } from 'react-redux';
import { latestLocOrLocAppSelector } from 'src/appv2/features/LetterOfCredit/redux';

const ThreadItem = ({
  thread,
  isThreadSelected,
  selectThread
}: {
  thread: ThreadsToUI;
  isThreadSelected: boolean;
  selectThread: (id: string) => void;
}) => {
  const mt = useAppI18nContext();
  const lastMessage = useMemo(
    () => thread.messages[thread.messages.length - 1],
    [thread]
  );
  const latestLoc = useSelector(latestLocOrLocAppSelector);
  const { hasAction } = useDraftActions(
    lastMessage.message,
    lastMessage.currentApprovers
  );

  const lastSenderName = useMemo(
    () =>
      getIdentityDisplayNamefromMembershipSnapshot(
        latestLoc,
        lastMessage.UIMessageData.author
      ),
    [lastMessage.UIMessageData.author, latestLoc]
  );

  /**
   * @description: For structured messages, the subject name is constant and comes in i18n format from BE and needs to be translated.
   * For general messages, the subject name is in plain text.
   **/
  const firstMessage = useMemo(
    () => ({
      ...thread.firstMessage.message,
      subject: mt('messageWithPrefix', {
        context: thread.dcVersion,
        count: thread.dpSequenceNumber,
        message: mt(thread.firstMessage.UIMessageData.subject)
      })
    }),
    [thread, mt]
  );

  const isThreadHighligted = useMemo(() => {
    const isUnread =
      thread.lastRead === null ||
      (lastMessage.UIMessageData.author !== getIdentity() &&
        thread.lastRead < lastMessage?.UIMessageData.creationTime);
    return isUnread || hasAction;
  }, [
    hasAction,
    lastMessage.UIMessageData.author,
    lastMessage.UIMessageData.creationTime,
    thread.lastRead
  ]);

  const threadBackgroundColor = useMemo(() => {
    if (isThreadSelected) return 'white';
    if (isThreadHighligted) return 'iceBlue';
    return 'smokeGrey';
  }, [isThreadHighligted, isThreadSelected]);

  return (
    <Box
      pad={{
        vertical: 'small',
        left: 'small',
        right: 'large'
      }}
      flex
      direction="column"
      background={threadBackgroundColor}
      border="bottom"
      onClick={() => selectThread(thread.threadId.id)}
      focusIndicator={false}
    >
      <Grid columns={['16px', 'auto']}>
        <Box flex justify={isThreadHighligted ? 'end' : 'start'}>
          {thread.hasAttachment && (
            <Box margin={{ top: 'xsmall' }}>
              <AttachFile size="small" />
            </Box>
          )}
          {isThreadHighligted && (
            <Box
              height="8px"
              width="8px"
              round="full"
              background="infoBlue"
              margin={{ vertical: 'xsmall', right: 'xsmall' }}
            />
          )}
        </Box>
        <Grid rows={['50%', '50%']}>
          <Box flex direction="row" justify="between">
            <Box flex direction="row" align="center">
              <Text size="small" color="ironGrey">
                {mt('message', { context: 'sentFrom', sender: lastSenderName })}
              </Text>
            </Box>

            <Text size="small" color="ironGrey">
              {getFormattedUtcDateFromToday(thread.lastRecorded, mt, {
                key: 'formattedDate'
              })}
            </Text>
          </Box>
          <ThreadItemSubject
            isThreadHighligted={isThreadHighligted}
            subject={firstMessage.subject}
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default ThreadItem;
