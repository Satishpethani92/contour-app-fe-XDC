import { createAsyncThunk, unwrapResult } from '@reduxjs/toolkit';
import {
  LetterOfCreditSliceState,
  stateSelector as locStateSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import {
  IDENTIFIER,
  MessagesSliceState,
  CreateMessageFields,
  CreateMessageTemplateType,
  GeneralMessageTemplateFields,
  ComposeMessage
} from './common';
import { stateSelector } from './selector';
import {
  getMessagesByType,
  sendGeneralMessage,
  uploadFiles,
  requestDcCancellation,
  getIsMaker,
  setThreadAsRead,
  sendAdviceOfDischargeMessage,
  sendAdviceOfReimbursement,
  sendBillingInstructions,
  sendMessageIntoThread,
  sendNoticeOfDiscrepancies,
  updateDraft,
  handleAsyncWorkflow,
  sendAdviceOfRefusal,
  sendAuthorizationToPayAcceptOrNegotiate
} from 'src/appv2/services';
import {
  GetMessageTemplateRequestResponse,
  MessageType,
  MessageTypeType,
  ReplyMessageIntoThreadRequest,
  ThreadsToUI,
  TypesOfMessages,
  TypesOfMessagesType,
  WorkflowResultPayload
} from 'src/types';
import { setSelectedThreadId } from './slice';
import { transformThreadsToUiByDcVersion } from '../api/transformThread';
import {
  formatGeneralMessageRequest,
  formatDcCancellationMessageRequest,
  formatAdviceOfDischargeMessageRequest,
  formatAdviceOfReimbursementMessageRequest,
  formatBillingInstructionsMessageRequest,
  formatNoticeOfDiscrepancyMessageRequest,
  formatDraftMessagePayload,
  formatAdviceOfRefusalMessageRequest,
  formatAuthorisationToPayMessageRequest
} from 'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages/utils/format';
import { draftId } from 'src/appv2/utils/api/draft';

/*
@description: This thunk is used to fetch the messages of the original DC, Amendments and Presentations and transform them to the UI.
@todo: transform Amendments and Presentations messages to the UI
*/
export const fetchAllTypesOfMessages = createAsyncThunk<
  ThreadsToUI[] | undefined,
  void
>(`${IDENTIFIER}/fetchAllTypesOfMessages`, async (_, { getState }) => {
  const locState = locStateSelector(getState() as LetterOfCreditSliceState);
  const {
    entity: { uuid }
  } = locState;

  if (uuid) {
    const threadUIPromise = Object.values(TypesOfMessages).map(async type => {
      const response = await getMessagesByType(uuid, type);
      const transformedResponse = transformThreadsToUiByDcVersion(
        response,
        type
      );
      return transformedResponse;
    });
    const result = await Promise.all(threadUIPromise);
    return result.flat().sort((a, b) => b.lastRecorded - a.lastRecorded);
  }
});

export const selectThread = createAsyncThunk<void, string | undefined>(
  `${IDENTIFIER}/selectThread`,
  async (threadId, { dispatch, getState }) => {
    const messagesGlobalState = stateSelector(getState() as MessagesSliceState);
    if (messagesGlobalState.threads?.length) {
      const id = threadId ?? messagesGlobalState.threads[0].threadId.id;
      if (getIsMaker()) {
        await setThreadAsRead(id);
      }
      dispatch(setSelectedThreadId(id));
    }
  }
);

export const getMessageTemplateRequest = (
  messageType: MessageTypeType | undefined,
  {
    messageFormState,
    composeMessage,
    uuid
  }: {
    messageFormState: CreateMessageFields<CreateMessageTemplateType>;
    composeMessage: ComposeMessage;
    uuid: string;
  }
): GetMessageTemplateRequestResponse | undefined => {
  const { versionType, dpLinId, dpLocRef } = composeMessage;
  switch (messageType) {
    case MessageType.LC_CANCELLATION_REQUEST: {
      const args = formatDcCancellationMessageRequest(messageFormState);
      return {
        request: { args },
        serviceRequest: () =>
          requestDcCancellation(uuid, {
            args: args
          })
      };
    }
    case MessageType.GENERAL: {
      const { attachments } =
        messageFormState as CreateMessageFields<GeneralMessageTemplateFields>;
      const request = {
        args: formatGeneralMessageRequest(
          messageFormState,
          uuid,
          versionType as TypesOfMessagesType,
          dpLinId
        )
      };
      if (attachments?.length) {
        request.args.attachments = attachments;
      }
      return {
        request,
        serviceRequest: () => sendGeneralMessage(request)
      };
    }
    case MessageType.ADVICE_DISCHARGE: {
      const request = {
        args: formatAdviceOfDischargeMessageRequest(
          messageFormState,
          uuid,
          versionType as TypesOfMessagesType,
          dpLinId
        )
      };
      return {
        request,
        serviceRequest: () => sendAdviceOfDischargeMessage(request)
      };
    }
    case MessageType.ADVICE_REIMBURSMENT_PAYMENT: {
      const request = {
        args: formatAdviceOfReimbursementMessageRequest(
          messageFormState,
          uuid,
          versionType as TypesOfMessagesType,
          dpLinId
        )
      };
      return {
        request,
        serviceRequest: () => sendAdviceOfReimbursement(request)
      };
    }
    case MessageType.BILL_INSTRUCTIONS: {
      const request = {
        args: formatBillingInstructionsMessageRequest(
          messageFormState,
          uuid,
          versionType as TypesOfMessagesType,
          dpLinId
        )
      };
      return {
        request,
        serviceRequest: () => sendBillingInstructions(request)
      };
    }
    case MessageType.NOTICE_DISCREPANCY: {
      const request = {
        args: formatNoticeOfDiscrepancyMessageRequest(
          messageFormState,
          uuid,
          versionType as TypesOfMessagesType,
          dpLinId,
          dpLocRef
        )
      };
      return {
        request,
        serviceRequest: () => sendNoticeOfDiscrepancies(request)
      };
    }

    case MessageType.ADVICE_REFUSAL: {
      const request = {
        args: formatAdviceOfRefusalMessageRequest(
          messageFormState,
          uuid,
          versionType as TypesOfMessagesType,
          dpLinId
        )
      };
      return {
        request,
        serviceRequest: () => sendAdviceOfRefusal(request)
      };
    }
    case MessageType.AUTHORISATION_PAYMENT: {
      const request = {
        args: formatAuthorisationToPayMessageRequest(
          messageFormState,
          uuid,
          versionType as TypesOfMessagesType,
          dpLinId,
          dpLocRef
        )
      };
      return {
        request,
        serviceRequest: () => sendAuthorizationToPayAcceptOrNegotiate(request)
      };
    }
  }
};

export const updateDraftMessage = createAsyncThunk<
  WorkflowResultPayload | null,
  {
    formattedRequest: GetMessageTemplateRequestResponse['request'] | undefined;
  }
>(
  `${IDENTIFIER}/updateDraftMessage`,
  async (updateDraftRequest, { getState }) => {
    const messagesGlobalState = stateSelector(getState() as MessagesSliceState);
    const { selectedThreadId, composeMessage } = messagesGlobalState;
    const { formattedRequest } = updateDraftRequest;
    const { editMode, draftMessage } = composeMessage;
    const draftActionId =
      (editMode.fromForm || editMode.fromReply) &&
      selectedThreadId &&
      draftMessage &&
      draftId(draftMessage.message);

    if (draftActionId && formattedRequest) {
      const draftMessageRequest = formatDraftMessagePayload(
        draftMessage?.draftData?.draftActionArgs,
        selectedThreadId,
        formattedRequest
      );
      return updateDraft(draftActionId, {
        args: draftMessageRequest
      }).then(workflowResult => handleAsyncWorkflow(workflowResult));
    }
    return null;
  }
);

/**
 * @description: This thunk is used to create a new message of different message type and select the newly created thread.
 */
export const sendMessage = createAsyncThunk<
  WorkflowResultPayload | null,
  CreateMessageFields<CreateMessageTemplateType>
>(
  `${IDENTIFIER}/sendMessage`,
  async (messageFormState, { getState, dispatch }) => {
    const locState = locStateSelector(getState() as LetterOfCreditSliceState);
    const {
      entity: { uuid }
    } = locState;
    const messagesGlobalState = stateSelector(getState() as MessagesSliceState);
    const {
      composeMessage: { editMode }
    } = messagesGlobalState;

    const messageRequest = getMessageTemplateRequest(messageFormState.type, {
      messageFormState,
      composeMessage: messagesGlobalState.composeMessage,
      uuid
    });
    if (editMode.fromForm)
      return dispatch(
        updateDraftMessage({ formattedRequest: messageRequest?.request })
      ).then(unwrapResult);
    return messageRequest?.serviceRequest() ?? null;
  }
);

export const replyMessageIntoThread = createAsyncThunk<
  null,
  { data: ReplyMessageIntoThreadRequest; threadId: string }
>(
  `${IDENTIFIER}/replyMessageIntoThread`,
  async (messageRequest, { getState, dispatch }) => {
    const messagesGlobalState = stateSelector(getState() as MessagesSliceState);
    const {
      composeMessage: { editMode }
    } = messagesGlobalState;
    if (editMode.fromReply)
      return dispatch(
        updateDraftMessage({
          formattedRequest: { args: messageRequest.data }
        })
      ).then(unwrapResult);

    return sendMessageIntoThread(messageRequest.threadId, {
      args: messageRequest.data
    });
  }
);

export const uploadAttachment = createAsyncThunk<string, FormData>(
  `${IDENTIFIER}/uploadAttachment`,
  async (attachment, { rejectWithValue }) => {
    try {
      return await uploadFiles(attachment);
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);
