import { Attachment, UniqueIdentifier } from './applicationCommon';
import { CurrentApproverState, DataWrapper } from './applicationState';
import {
  BusinessAccessType,
  MessageStateType,
  ProductType,
  TypesOfMessagesType
} from './enum';
import {
  Values,
  Nullable,
  DraftAction,
  DraftComment,
  Optional,
  WorkflowResultPayload
} from 'src/types';
import { CreateMessageTemplateType } from 'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages/redux';

export type MessageDraft = {
  flow: Nullable<DraftAction['flow']>;
  returned: boolean;
  returnReason: Nullable<DraftComment>;
  nextAction?: BusinessAccessType;
  draftActionArgs?: GeneralMessageState;
};

export type Message<
  T extends GeneralMessageState,
  E extends StructuredMessageToUITypes = CommonMessageInfo
> = {
  message: DataWrapper<
    T,
    { message: T; messageType: MessageStateType },
    GeneralMessageState
  >;
  currentApprovers: CurrentApproverState;
  messageType: MessageStateType;
  recordedTime: number;
  sequenceNumber: number;
} & E;

export type GeneralMessageState = {
  appLinId: Nullable<UniqueIdentifier>;
  attachments: Attachment[];
  author: string;
  body: string;
  creationTime: number;
  dpVersion: number;
  lcVersion: number;
  linearId: UniqueIdentifier;
  p2pLinId: Nullable<UniqueIdentifier>;
  p2pType: TypesOfMessagesType;
  participants: string[];
  recipients: string[];
  sequenceNumber: number;
  subject: string;
  threadId: UniqueIdentifier;
  acceptCancellation: boolean;
  allAgree: Optional<boolean>;
  props?: MessageTemplateExtraProps;
  skipApprovalProcess: boolean;
  productAccess: ProductType;
};

export type MessageThread<T extends GeneralMessageState> = {
  lastRead: number;
  lastRecorded: number;
  message: Message<T>[];
  messageType: MessageStateType;
  pinned: boolean;
  threadId: UniqueIdentifier;
};

export type MessageAttachmentsToUI = Pick<
  Attachment,
  'id' | 'name' | 'size'
> & {
  senderParty?: string;
  creationTimestamp?: number;
};

export type CommonUIMessageData = Omit<GeneralMessageState, 'props'> &
  Optional<{
    props: Pick<AuthorisationToPayMessageExtraProps['props'], 'lcRef'> &
      CreateMessageTemplateType;
  }>;

export type CommonMessageInfo = {
  attachmentsToUI: MessageAttachmentsToUI[];
  draftData: Nullable<MessageDraft>;
  UIMessageData: CommonUIMessageData;
  isInitialRequestMessage: boolean;
};

export type LCCancellationMessageToUI = {
  isLcValidationAvailable?: boolean;
};

export type StructuredMessageToUITypes =
  | CommonMessageInfo
  | LCCancellationMessageToUI;

export type ThreadsToUI<
  S extends StructuredMessageToUITypes = CommonMessageInfo
> = Pick<
  MessageThread<GeneralMessageState>,
  'lastRead' | 'lastRecorded' | 'threadId' | 'messageType'
> & {
  messages: Message<GeneralMessageState, S>[];
  hasAttachment: boolean;
  dcVersion: TypesOfMessagesType;
  threadDpLinearId?: string;
  dpSequenceNumber?: number;
  firstMessage: Message<GeneralMessageState, S>;
};

export type MessageTypeType = Values<typeof MessageType>;

export type MessageTemplateExtraProps =
  | AdviceOfDischargeMessageExtraProps['props']
  | AdviceOfReimbursementMessageExtraProps['props']
  | BillOfInstructionsMessageExtraProps['props']
  | AdviceOfRefusalMessageExtraProps['props']
  | NoticeOfDiscrepancyMessageExtraProps['props']
  | AuthorisationToPayMessageExtraProps['props'];

export type AllMessageTemplatesRequestsProps =
  | AdviceOfDischargeMessageExtraProps
  | AdviceOfReimbursementMessageExtraProps
  | BillOfInstructionsMessageExtraProps
  | NoticeOfDiscrepancyMessageExtraProps
  | AuthorisationToPayMessageExtraProps
  | AdviceOfRefusalMessageExtraProps;

export type MessageRequest<T> = {
  appLinId: string;
  dpLinId?: string | null;
  body: string;
  p2pType: TypesOfMessagesType;
  recipients: string[];
  subject: string;
  skipApprovalProcess: boolean;
  productAccess: ProductType;
} & T;

export type GeneralMessageRequest = {
  attachments?: Attachment[];
};

export type ReplyMessageIntoThreadRequest = Pick<
  MessageRequest<GeneralMessageRequest>,
  'body' | 'subject' | 'attachments' | 'skipApprovalProcess' | 'productAccess'
>;

export type DcCancellationMessageRequest = {
  body: string;
  subject: string;
};

export type ReplyToDcCancellationMessageRequest = {
  subject: string;
  acceptCancellation: boolean;
};

export type AdviceOfDischargeMessageExtraProps = {
  props: {
    additionalInformation: string;
    amountOfUtilisation: string;
    dateOfAdviceOfPaymentAcceptanceNegotiation: string;
    presentingBankRef: string;
    senderTrn: string;
  };
};

export type AdviceOfRefusalMessageExtraProps = {
  props: {
    senderTrn: string;
    presentingBankRef: string;
    dateOfUtilisation: number;
    amountOfUtilisation?: string;
    chargesClaimed?: string;
    totalAmountClaimed: string;
    claimDebitDate?: number;
    accountWithBank?: string;
    discrepancies: string;
    disposalOfDocuments: {
      code: string;
      additionalInformation?: string;
    };
  };
};

export type AdviceOfReimbursementMessageExtraProps = {
  props: {
    additionalInformation: string;
    amountReimbursed: string;
    beneficiaryBank: string;
    date: string;
    presentingBankRef: string;
    receiverCorrespondent: string;
    senderCorrespondent: string;
    senderToReceiverCode: Nullable<string>;
    senderToReceiverInformation: string;
    senderTrn: string;
    totalAmountClaimed: string;
  };
};

export type BillOfInstructionsMessageExtraProps = {
  props: {
    accountToDebit: string;
    amount: string;
    otherInstructions: string;
    settlementMethod: string;
  };
};

export type NoticeOfDiscrepancyMessageExtraProps = {
  props: {
    accountWithBank?: string;
    additionalAmountClaimed?: string;
    principalAmountClaimed: string;
    totalAmount: string;
    senderTrn: string;
    senderToReceiverInformation?: string;
    lcRef?: string;
    body?: string;
    chargesAdded?: {
      amount: string;
      code: string[];
      details?: string;
    };
    chargesDeducted?: {
      amount: string;
      code: string[];
      details?: string;
    };
  };
};

export type AuthorisationToPayMessageExtraProps = {
  props: {
    presentingBankRef: string;
    furtherIdentification: string;
    dateOfAdviceOfDiscrepancy: string;
    totalAmountAdvised?: string;
    netAmountDate: string;
    netAmount?: string;
    senderCorrespondent: string;
    receiverCorrespondent?: string;
    beneficiaryBank?: string;
    additionalInformation?: string;
    senderToReceiverCode?: string;
    senderToReceiverInformation?: string;
    chargedDeducted?: {
      amount: string;
      code: string[];
      details?: string;
    };
    lcRef?: string;
  };
};

export type GetMessageTemplateRequestResponse = {
  request: {
    args:
      | DcCancellationMessageRequest
      | MessageRequest<AllMessageTemplatesRequestsProps>
      | ReplyMessageIntoThreadRequest;
  };
  serviceRequest: () => Promise<WorkflowResultPayload>;
};

export const MessageType = {
  GENERAL: 'GENERAL',
  LC_CANCELLATION_REQUEST: 'LC_CANCELLATION_REQUEST',
  ADVICE_DISCHARGE: 'ADVICE_DISCHARGE',
  ADVICE_REIMBURSMENT_PAYMENT: 'ADVICE_REIMBURSMENT_PAYMENT',
  AUTHORISATION_PAYMENT: 'AUTHORISATION_PAYMENT',
  NOTICE_DISCREPANCY: 'NOTICE_DISCREPANCY',
  ADVICE_REFUSAL: 'ADVICE_REFUSAL',
  BILL_INSTRUCTIONS: 'BILL_INSTRUCTIONS'
} as const;
