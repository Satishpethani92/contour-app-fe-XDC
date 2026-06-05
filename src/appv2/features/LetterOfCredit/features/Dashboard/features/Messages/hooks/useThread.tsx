import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import { isEmpty } from 'src/appv2/utils/validation';
import {
  GeneralMessageState,
  Message,
  MessageTypeState,
  Nullable,
  ThreadsToUI
} from 'src/types';
import {
  allThreadsSelector,
  composeDraftMessageSelector,
  isEditingDraftMessageFromReplySelector
} from '../redux';

export const useThread = (
  threadId: Nullable<string>
): {
  selectedThread: ThreadsToUI | undefined;
  canReplyInThread: boolean;
  lcCancellationMessage: {
    isValidationBtnsAvailable: boolean;
    isAgreedByAll: boolean;
    isRejectedByAny: boolean;
  };
  pendingMessages: Message<GeneralMessageState>[];
  messages: Message<GeneralMessageState>[];
  deliveredMessages: Message<GeneralMessageState>[];
  getInitialRequestMessage: () => Message<GeneralMessageState> | undefined;
} => {
  const allThreads = useSelector(allThreadsSelector);
  const currentIdentity = useSelector(currentIdentitySelector);
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const draftMessage = useSelector(composeDraftMessageSelector);
  const isEditingFromReply = useSelector(
    isEditingDraftMessageFromReplySelector
  );

  const selectedThread = useMemo(
    () => allThreads?.find(thread => thread.threadId.id === threadId),
    [allThreads, threadId]
  );

  const isThreadOfTypeLcCancellation = useMemo(
    () =>
      selectedThread?.messageType ===
      MessageTypeState.LC_CANCELLATION_MESSAGE_STATE,
    [selectedThread?.messageType]
  );

  const pendingMessages = useMemo(
    () =>
      selectedThread?.messages.filter(item => {
        return (
          item.draftData &&
          !(
            item.UIMessageData.linearId.id ===
              draftMessage?.UIMessageData.linearId.id && isEditingFromReply
          )
        );
      }) || [],
    [
      draftMessage?.UIMessageData.linearId.id,
      isEditingFromReply,
      selectedThread?.messages
    ]
  );
  const deliveredMessages = useMemo(
    () => selectedThread?.messages.filter(item => !item.draftData) || [],
    [selectedThread]
  );

  const isThreadPendingForLcCancellationValidation = useMemo(
    () =>
      isThreadOfTypeLcCancellation &&
      !isEmpty(selectedThread?.messages) &&
      selectedThread?.messages.every(
        m =>
          m.UIMessageData.author !== currentIdentity?.party &&
          m.UIMessageData.acceptCancellation
      ),
    [
      currentIdentity?.party,
      isThreadOfTypeLcCancellation,
      selectedThread?.messages
    ]
  );

  const canReplyInThread = useMemo(
    () =>
      !!(maker && !isThreadOfTypeLcCancellation && deliveredMessages?.length),
    [deliveredMessages?.length, isThreadOfTypeLcCancellation, maker]
  );

  const { isLcCancellationAgreedByAll, isLcCancellationRejectedByAny } =
    useMemo(() => {
      return {
        isLcCancellationAgreedByAll: deliveredMessages?.some(
          m => m.message._data?.allAgree
        ),
        isLcCancellationRejectedByAny: deliveredMessages?.some(
          m => !m.message._data?.acceptCancellation
        )
      };
    }, [deliveredMessages]);

  return {
    selectedThread,
    canReplyInThread,
    lcCancellationMessage: {
      isValidationBtnsAvailable: !!(
        isThreadPendingForLcCancellationValidation && maker
      ),
      isAgreedByAll: !!(
        isLcCancellationAgreedByAll && isThreadOfTypeLcCancellation
      ),
      isRejectedByAny: !!(
        isLcCancellationRejectedByAny && isThreadOfTypeLcCancellation
      )
    },
    pendingMessages: pendingMessages,
    deliveredMessages: deliveredMessages,
    messages: [...deliveredMessages, ...pendingMessages],
    getInitialRequestMessage: () =>
      selectedThread?.messages.find(m => m.isInitialRequestMessage)
  };
};
