import React from 'react';
import { Grid } from '@contour/ui-templates/components';
import { ThreadsToUI } from 'src/types';
import { useThread } from '../../../hooks/useThread';
import { DisplayMessages } from './DisplayMessages';
import MessagesTabFooter from './MessagesTabFooter';

const MessagesTab = ({ selectedThread }: { selectedThread: ThreadsToUI }) => {
  const { messages, canReplyInThread } = useThread(selectedThread.threadId.id);

  return (
    <Grid
      rows={['1fr', 'auto']}
      fill
      pad={{ horizontal: 'large', bottom: 'large' }}
    >
      <DisplayMessages
        messages={messages}
        selectedThreadId={selectedThread.threadId.id}
      />
      {canReplyInThread && (
        <MessagesTabFooter
          threadId={selectedThread.threadId}
          messageSubject={selectedThread.firstMessage.UIMessageData.subject}
        />
      )}
    </Grid>
  );
};

export default MessagesTab;
