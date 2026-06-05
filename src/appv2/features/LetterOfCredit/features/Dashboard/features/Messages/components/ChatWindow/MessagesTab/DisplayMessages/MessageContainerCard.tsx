import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { PropsWithChildren } from 'react';
import { MessageStatus } from './MessageStatus';
import { DraftWorkflowStatusType } from 'src/types';
import { Nullable } from 'src/types';

type MessageContainerCardProps = {
  draftWorkflowStatus: Nullable<DraftWorkflowStatusType>;
  isReply?: boolean;
};

export const MessageContainerCard = ({
  draftWorkflowStatus,
  isReply = false,
  children
}: PropsWithChildren<MessageContainerCardProps>) => {
  return (
    <Box
      flex
      direction="row"
      alignSelf={isReply ? 'start' : 'end'}
      width={{ max: '70%', min: '50%' }}
    >
      <Box
        pad={{ vertical: 'xsmall', horizontal: 'small' }}
        background={isReply ? 'cloudGrey' : 'iceBlue'}
        round="xsmall"
        gap="xsmall"
        fill
      >
        {children}
      </Box>
      {!isReply && <MessageStatus draftWorkflowStatus={draftWorkflowStatus} />}
    </Box>
  );
};
