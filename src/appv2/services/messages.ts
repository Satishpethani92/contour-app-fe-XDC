import { makeUrlBuilder } from 'src/appv2/utils/url';
import {
  GeneralMessageRequest,
  TypesOfMessagesType,
  DcCancellationMessageRequest,
  MessageRequest,
  AdviceOfDischargeMessageExtraProps,
  AdviceOfReimbursementMessageExtraProps,
  BillOfInstructionsMessageExtraProps,
  ReplyMessageIntoThreadRequest,
  ReplyToDcCancellationMessageRequest,
  NoticeOfDiscrepancyMessageExtraProps,
  WorkflowResultPayload,
  AdviceOfRefusalMessageExtraProps,
  AuthorisationToPayMessageExtraProps
} from 'src/types';
import http from './http';

const PATH = '/messages';

const messagesByTypeUrl = makeUrlBuilder`${PATH}/appLinId/${'id'}/types/${'type'}`;

const messageURL = makeUrlBuilder`${PATH}/${'type'}`;

/**
 * @description Get all messages by type(Original DC, Amendments, Presentations).
 */
export const getMessagesByType = (
  id: string,
  messageType: TypesOfMessagesType
) => http.get<any>(messagesByTypeUrl({ id, type: messageType }));

export const sendGeneralMessage = (data: {
  args: MessageRequest<GeneralMessageRequest>;
}) =>
  http.post<WorkflowResultPayload>(messageURL({ type: 'generalMessage' }), {
    data
  });

export const sendMessageIntoThread = (
  id: string,
  data: { args: ReplyMessageIntoThreadRequest }
) =>
  http.post(messageURL({ type: `reply/${id}` }), {
    data
  });

export const requestDcCancellation = (
  id: string,
  data: { args: DcCancellationMessageRequest }
) =>
  http.post<WorkflowResultPayload>(
    messageURL({ type: `lcCancellation/${id}` }),
    {
      data
    }
  );

export const replyToLcCancellationRequest = (
  id: string,
  data: { args: ReplyToDcCancellationMessageRequest }
) =>
  http.post<WorkflowResultPayload>(
    messageURL({ type: `lcCancellation/reply/${id}` }),
    {
      data
    }
  );

export const sendAdviceOfDischargeMessage = (data: {
  args: MessageRequest<AdviceOfDischargeMessageExtraProps>;
}) =>
  http.post<WorkflowResultPayload>(messageURL({ type: 'adviceOfDischarge' }), {
    data
  });
export const sendAdviceOfReimbursement = (data: {
  args: MessageRequest<AdviceOfReimbursementMessageExtraProps>;
}) =>
  http.post<WorkflowResultPayload>(
    messageURL({ type: 'adviceOfReimbursement' }),
    {
      data
    }
  );

export const sendBillingInstructions = (data: {
  args: MessageRequest<BillOfInstructionsMessageExtraProps>;
}) =>
  http.post<WorkflowResultPayload>(messageURL({ type: 'billInstructions' }), {
    data
  });

export const sendNoticeOfDiscrepancies = (data: {
  args: MessageRequest<NoticeOfDiscrepancyMessageExtraProps>;
}) =>
  http.post<WorkflowResultPayload>(
    messageURL({ type: 'noticeOfDiscrepancies' }),
    {
      data
    }
  );

export const sendAdviceOfRefusal = (data: {
  args: MessageRequest<AdviceOfRefusalMessageExtraProps>;
}) =>
  http.post<WorkflowResultPayload>(messageURL({ type: 'adviceOfRefusal' }), {
    data
  });

export const sendAuthorizationToPayAcceptOrNegotiate = (data: {
  args: MessageRequest<AuthorisationToPayMessageExtraProps>;
}) =>
  http.post<WorkflowResultPayload>(
    messageURL({ type: 'authorisationToPayAcceptOrNegotiate' }),
    {
      data
    }
  );

export const setThreadAsRead = (id: string) =>
  http.post<WorkflowResultPayload>(messageURL({ type: 'thread/read' }), {
    data: {
      threadID: id
    }
  });
