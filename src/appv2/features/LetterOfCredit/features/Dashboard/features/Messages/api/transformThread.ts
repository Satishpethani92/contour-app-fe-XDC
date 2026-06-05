import {
  CommonMessageInfo,
  GeneralMessageState,
  Message,
  MessageThread,
  MessageTypeState,
  PaginationResponse,
  ThreadsToUI,
  TypesOfMessages,
  TypesOfMessagesType
} from 'src/types';
import { getThreadDpLinId, transformMessagesByState } from './transformMessage';

export const transformThreadsToUiByDcVersion = (
  data: PaginationResponse<MessageThread<GeneralMessageState>>,
  dcVersion: TypesOfMessagesType
) => {
  const { content } = data;
  const transformedThreads: ThreadsToUI[] = [];
  content.forEach(thread => {
    const transformedMessages: Message<GeneralMessageState>[] =
      transformMessagesByState(thread.message);
    const hasAttachment = transformedMessages.some(item => {
      return item.attachmentsToUI.length > 0;
    });
    transformedThreads.push({
      messages: transformedMessages,
      lastRead: thread.lastRead,
      lastRecorded: thread.lastRecorded,
      hasAttachment,
      dcVersion,
      threadId: thread.threadId,
      threadDpLinearId:
        dcVersion === TypesOfMessages.DEMAND_PRESENTATION
          ? getThreadDpLinId(thread.message)
          : undefined,
      firstMessage: transformedMessages[0],
      messageType: thread.messageType
    });
  });
  return transformedThreads;
};

export const mapPresentationThreadToSequenceNumber = (
  thread: ThreadsToUI,
  presentationsSequencesWithIds: {
    id: string | undefined;
    sequence: number;
  }[]
) => {
  if (thread.threadDpLinearId && presentationsSequencesWithIds.length) {
    const presentationSequence = presentationsSequencesWithIds.find(
      s => s.id === thread.threadDpLinearId
    );
    if (presentationSequence) {
      return { ...thread, dpSequenceNumber: presentationSequence.sequence };
    }
  }
  return thread;
};

export const isDcCancellationRequestPending = (
  threads?: ThreadsToUI<CommonMessageInfo>[]
): boolean => {
  if (!threads?.length) return false;
  const dcCancellationRequestPendingThread = threads.find(thread => {
    return (
      thread.messageType === MessageTypeState.LC_CANCELLATION_MESSAGE_STATE
    );
  });

  if (dcCancellationRequestPendingThread) {
    const hasUndeliveredMessage =
      dcCancellationRequestPendingThread.messages.some(
        item => !!item.draftData
      );
    const deliveredMessages =
      dcCancellationRequestPendingThread.messages.filter(
        item => !item.draftData
      );
    const isPendingOrCompletedCancellation = deliveredMessages.every(
      item => item.message._data?.acceptCancellation
    );
    if (hasUndeliveredMessage || isPendingOrCompletedCancellation) {
      return true;
    }
  }
  return false;
};
