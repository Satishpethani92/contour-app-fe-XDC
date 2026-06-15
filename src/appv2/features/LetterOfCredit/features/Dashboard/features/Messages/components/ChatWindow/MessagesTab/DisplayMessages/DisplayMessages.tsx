import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { isDate1AfterDate2 } from 'src/appv2/utils/moment';
import { Message, GeneralMessageState } from 'src/types';
import { useThread } from '../../../../hooks';
import { LcCancellationApprovalAction } from './Actions/LcCancellationApprovalAction';
import { MessageContainer } from './MessageContainer';
import { FinalLcCancellationMessage } from './StructuredMessages';
import { DraftWorkflowStatus, DraftConsumeType } from 'src/types';
import { Optional } from 'src/appv2/utils/optional';

const computeDraftWorkflowStatus = (message: Message<GeneralMessageState>) => {
  const drafts = message.message.drafts;
  if (!Array.isArray(drafts) || drafts.length === 0) return null;
  return Optional.ofNullable(drafts[0])
    .map(it => {
      if (!it.canNowExecute) {
        return DraftWorkflowStatus.InProgress;
      } else if (!!it.consumedBy && it.canNowExecute) {
        return DraftWorkflowStatus.Submitting;
      } else if (it.consumeType === DraftConsumeType.FAILED) {
        return DraftWorkflowStatus.Failed;
      } else if (it.consumeType === DraftConsumeType.EXECUTE) {
        return DraftWorkflowStatus.Completed;
      } else {
        console.log('HERE!!!!');
        return DraftWorkflowStatus.Completed;
      }
    })
    .orElseNull();
};

export const DisplayMessages = ({
  messages,
  selectedThreadId
}: {
  messages: Message<GeneralMessageState>[];
  selectedThreadId: string;
}) => {
  const { lcCancellationMessage } = useThread(selectedThreadId);
  return (
    <Box flex direction="column" gap="small" alignSelf="start">
      {messages.map((item, index) => (
        <Box direction="column" key={item.UIMessageData.linearId.id}>
          <MessageContainer
            showDateSeparator={
              isDate1AfterDate2(
                item.recordedTime,
                messages[index === 0 ? index : index - 1].recordedTime,
                'day'
              ) || item.isInitialRequestMessage
            }
            message={item}
            key={item.UIMessageData.linearId.id}
            isDraft={!!item.draftData}
            draftWorkflowStatus={computeDraftWorkflowStatus(item)}
          />
        </Box>
      ))}
      {lcCancellationMessage.isValidationBtnsAvailable && (
        <LcCancellationApprovalAction selectedThreadId={selectedThreadId} />
      )}

      {(lcCancellationMessage.isAgreedByAll ||
        lcCancellationMessage.isRejectedByAny) && (
        <FinalLcCancellationMessage
          accepted={lcCancellationMessage.isAgreedByAll}
          rejected={lcCancellationMessage.isRejectedByAny}
        />
      )}
    </Box>
  );
};
