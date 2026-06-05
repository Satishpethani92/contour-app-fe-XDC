import React from 'react';
import { Box, Text } from '@contour/ui-templates/components';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import { downloadFile } from 'src/app/services';
import { getIdentityDisplayNamefromMembershipSnapshot } from 'src/appv2/features/LetterOfCredit/api/transform';
import { latestLocOrLocAppSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import { GeneralMessageState, Message, MessageTypeState } from 'src/types';
import AttachmentCard from '../../../CreateMessage/Attachments/AttachmentCard';
import { DraftActions } from './Actions/DraftActions';
import { DisplayLcCancellationMessage } from './StructuredMessages';
import { MessageContainerCard } from './MessageContainerCard';
import {
  AdviceOfDischargeMessageTemplateFields,
  AdviceOfRefusalFields,
  AdviceOfReimbursementTemplateFields,
  AuthorisationToPayFields,
  BillingMessageTemplateFields,
  NoticeOfDiscrepancyFields
} from '../../../../redux';
import {
  AdviceOfReimbursement,
  BillOfInstructions,
  NoticeOfDiscrepancy,
  AdviceOfDischarge,
  AdviceOfRefusal,
  AuthorisationToPay
} from './StructuredMessages';
import HR from 'src/appv2/components/HR';
import { formatFileSize } from 'src/appv2/utils/file';
import { DraftWorkflowStatusType } from 'src/types';
import { Nullable } from 'src/types';

export const MessageContainer = ({
  message,
  isDraft = false,
  draftWorkflowStatus,
  showDateSeparator = false
}: {
  showDateSeparator: boolean;
  message: Message<GeneralMessageState>;
  draftWorkflowStatus: Nullable<DraftWorkflowStatusType>;
  isDraft?: boolean;
}) => {
  const latestLoc = useSelector(latestLocOrLocAppSelector);
  const currentIdentity = useSelector(currentIdentitySelector);
  const authorName = useMemo(
    () =>
      getIdentityDisplayNamefromMembershipSnapshot(
        latestLoc,
        message.UIMessageData.author
      ),
    [latestLoc, message.UIMessageData.author]
  );
  const isMessageSentByCurrentUser = useMemo(
    () => message.UIMessageData.author === currentIdentity?.party,
    [currentIdentity?.party, message.UIMessageData.author]
  );

  /**
   * @description: note only the first message is of type structured message and the rest are of type text/replies
   * @note: isInitialRequestMessage key is used to differentiate between first sent structured message and text/replies
   */
  const renderMessageBody = useMemo(() => {
    switch (message.messageType) {
      case MessageTypeState.LC_CANCELLATION_MESSAGE_STATE:
        return <DisplayLcCancellationMessage message={message} />;
      case message.isInitialRequestMessage &&
        MessageTypeState.ADVICE_OF_DISCHARGE:
        return (
          <AdviceOfDischarge
            {...(message.UIMessageData
              .props as AdviceOfDischargeMessageTemplateFields)}
          />
        );
      case message.isInitialRequestMessage &&
        MessageTypeState.ADVICE_REIMBURSMENT_PAYMENT:
        return (
          <AdviceOfReimbursement
            {...(message.UIMessageData
              .props as AdviceOfReimbursementTemplateFields)}
          />
        );
      case message.isInitialRequestMessage &&
        MessageTypeState.BILL_INSTRUCTIONS:
        return (
          <BillOfInstructions
            {...(message.UIMessageData.props as BillingMessageTemplateFields)}
          />
        );
      case message.isInitialRequestMessage &&
        MessageTypeState.NOTICE_DISCREPANCY:
        return (
          <NoticeOfDiscrepancy
            {...(message.UIMessageData.props as NoticeOfDiscrepancyFields)}
          />
        );
      case message.isInitialRequestMessage && MessageTypeState.ADVICE_REFUSAL:
        return (
          <AdviceOfRefusal
            {...(message.UIMessageData.props as AdviceOfRefusalFields)}
          />
        );
      case message.isInitialRequestMessage &&
        MessageTypeState.AUTHORISATION_PAYMENT:
        return (
          <AuthorisationToPay
            {...(message.UIMessageData.props as AuthorisationToPayFields)}
          />
        );
      default:
        return (
          <Text style={{ whiteSpace: 'pre-wrap' }} wordBreak="break-word">
            {message.UIMessageData.body}
          </Text>
        );
    }
  }, [message]);

  return (
    <>
      {showDateSeparator && (
        <HR
          text={formatDateTime(
            message.UIMessageData.creationTime,
            DateTimeFormat.ShortDate
          )}
        />
      )}

      <MessageContainerCard
        draftWorkflowStatus={draftWorkflowStatus}
        isReply={!isMessageSentByCurrentUser}
      >
        <Text weight={600} color="slateGrey">
          {authorName}
        </Text>
        <Box direction="column" style={{ wordBreak: 'break-word' }}>
          {renderMessageBody}
          {isDraft && <DraftActions message={message} />}
          {message.attachmentsToUI.length > 0 && (
            <Box width={{ max: '80%' }} margin={{ top: 'medium' }}>
              {message.attachmentsToUI.map(attachment => (
                <AttachmentCard
                  key={attachment.id}
                  fileName={attachment.name}
                  size={attachment.size ? formatFileSize(attachment.size) : ''}
                  showFileIcon
                  onFileNameClick={() =>
                    downloadFile(attachment.id, attachment.name)
                  }
                  cardBoxProps={{
                    margin: { bottom: 'small' }
                  }}
                />
              ))}
            </Box>
          )}
        </Box>

        <Text alignSelf="end" color="ironGrey" size="small">
          {formatDateTime(
            message.UIMessageData.creationTime || message.recordedTime,
            DateTimeFormat.ShortTime
          )}
        </Text>
      </MessageContainerCard>
    </>
  );
};
