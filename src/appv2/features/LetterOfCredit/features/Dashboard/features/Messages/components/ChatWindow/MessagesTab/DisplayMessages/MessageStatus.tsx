import React from 'react';
import { Box, Text, Tip } from '@contour/ui-templates/components';
import { useMemo } from 'react';
import { MessagePending, MessageSent } from '@contour/ui-templates/icons';
import { useAppI18nContext } from '../../../../i18n';
import { DraftWorkflowStatusType } from 'src/types';
import { DraftWorkflowStatus } from 'src/types';
import { Nullable } from 'src/types';

export const MessageStatus = ({
  draftWorkflowStatus
}: {
  draftWorkflowStatus: Nullable<DraftWorkflowStatusType>;
}) => {
  const t = useAppI18nContext();
  const { statusIcon, statusMessage } = useMemo(() => {
    if (draftWorkflowStatus === DraftWorkflowStatus.InProgress) {
      return {
        statusIcon: <MessagePending color="infoBlue" />,
        statusMessage: t('text', { context: 'pendingApproval' })
      };
    } else if (draftWorkflowStatus === DraftWorkflowStatus.Submitting) {
      return {
        statusIcon: <MessagePending color="infoBlue" />,
        statusMessage: t('text', { context: 'pendingSend' })
      };
    } else {
      return {
        statusIcon: <MessageSent color="infoBlue" />,
        statusMessage: t('text', { context: 'sent' })
      };
    }
  }, [draftWorkflowStatus, t]);

  return (
    <Tip
      plain
      dropProps={{ align: { bottom: 'top' } }}
      content={
        <Box align="center">
          <Text>{statusMessage}</Text>
        </Box>
      }
      {...({ children: undefined } as any)}
    >
      <Box alignSelf="end" margin={{ left: 'xsmall' }}>
        {statusIcon}
      </Box>
    </Tip>
  );
};
