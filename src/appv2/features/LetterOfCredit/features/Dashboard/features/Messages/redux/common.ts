import {
  Attachment,
  ChargesCode,
  MessageTypeType,
  GeneralMessageState,
  Nullable,
  ThreadsToUI,
  TypesOfMessagesType,
  Message,
  AuthorisationIdentification,
  ProductType
} from 'src/types';
import { Option } from 'src/appv2/components/Form';
import { PayloadAction } from '@reduxjs/toolkit';
export const IDENTIFIER = 'Messages';

export type ComposeMessage = {
  versionType?: TypesOfMessagesType;
  versionLabel?: string;
  dpLinId?: string;
  editMode: { fromReply?: boolean; fromForm?: boolean };
  draftMessage: Nullable<Message<GeneralMessageState>>;
  dpLocRef?: string;
};

export type MessagesState = {
  selectedThreadId: Nullable<string>;
  threads?: ThreadsToUI[];
  composeMessage: ComposeMessage;
  isChatWindowLoading: boolean;
};

export type MessagesSliceState = {
  [IDENTIFIER]: MessagesState;
};

export type ComposeMessageAction = PayloadAction<Partial<ComposeMessage>>;
export type EditModeAction = PayloadAction<
  Partial<{ fromReply?: boolean; fromForm?: boolean }>
>;

export type GeneralMessageTemplateFields = {
  message: string;
  attachments?: Attachment[];
};

export type CancellationMessageTemplateFields = {
  message: string;
};

export type AdviceOfDischargeMessageTemplateFields = {
  message: string;
  amount: string;
  dateOfAdvice: string;
};

export type AdviceOfReimbursementTemplateFields = {
  totalAmountClaimed: string;
  amountReimbursed: string;
  reimbursementDueDate: string;
  senderCorrespondent: string;
  receiverCorrespondent: string;
  beneficiaryBank: string;
  senderToReceiverInformation: string;
  message: string;
};

export type BillingMessageTemplateFields = {
  message: string;
  settlementMethod: string;
  settlementAmount: string;
};

export type NoticeOfDiscrepancyFields = {
  message: string;
  principalAmount: string;
  additionalAmount?: string;
  chargesToAdd?: boolean;
  chargesCodeAddAmount: string;
  chargesCodeAdd: string[];
  detailsAdd?: string;
  chargesToDeduct?: boolean;
  chargesCodeDeductAmount: string;
  chargesCodeDeduct: string[];
  detailsDeduct?: string;
  totalAmount: string;
  accountWithBank?: string;
  senderToReceiverInformation?: string;
  noticeOfDiscrepancy?: string;
};

export type AdviceOfRefusalFields = {
  message: string;
  senderReferenceNumber: string;
  presentingBankReferenceNumber: string;
  dateOfUtilisation: string;
  amountOfUtilisation?: string;
  chargesClaimed?: string;
  totalAmountClaimed: string;
  claimDebitDate?: string;
  accountWithBank?: string;
  discrepancies: string;
  disposalOfDocumentsCode: string;
  additionalInformation?: string;
  disposalOfDocumentsCodeAndInformation?: string;
};

export type AuthorisationToPayFields = {
  message: string;
  furtherIdentification: string;
  dateOfAdviceOfDiscrepancy: string;
  totalAmountAdvised: string;
  chargesToDeduct?: boolean;
  chargesCodeDeductAmount: string;
  chargesCodeDeduct: string[];
  detailsDeduct?: string;
  netAmount?: string;
  netAmountDate: string;
  senderCorrespondent: string;
  receiverCorrespondent?: string;
  beneficiaryBank?: string;
  additionalInformation?: string;
  senderToReceiverCode?: boolean;
  senderToReceiverInformation?: string;
};

export type CreateMessageTemplateType =
  | GeneralMessageTemplateFields
  | CancellationMessageTemplateFields
  | AdviceOfDischargeMessageTemplateFields
  | AdviceOfReimbursementTemplateFields
  | BillingMessageTemplateFields
  | NoticeOfDiscrepancyFields
  | AdviceOfRefusalFields
  | AuthorisationToPayFields;

export type CreateMessageFields<
  MessageTemplate extends CreateMessageTemplateType
> = {
  type: MessageTypeType | undefined;
  subject: string;
  subjectI18Key: string;
  to: Option[];
  skipApprovalProcess: boolean;
  productAccess: ProductType;
} & MessageTemplate;

export const ChargesDeductedCodeOptions = [
  ChargesCode.AGENT,
  ChargesCode.COMM,
  ChargesCode.CORCOM,
  ChargesCode.DISC,
  ChargesCode.INSUR,
  ChargesCode.POST,
  ChargesCode.STAMP,
  ChargesCode.TELECHAR,
  ChargesCode.WAREHOUS
];

export const ChargesAddedCodeOptions = [
  ChargesCode.ACCPTCOM,
  ChargesCode.ADVCOM,
  ChargesCode.AMNDCOM,
  ChargesCode.CONFCOM,
  ChargesCode.CORCOM,
  ChargesCode.DEFCOM,
  ChargesCode.DSCRPCOM,
  ChargesCode.HANDLCOM,
  ChargesCode.INTEREST,
  ChargesCode.MISC,
  ChargesCode.NEGCOM,
  ChargesCode.NOTFCOM,
  ChargesCode.PAYCOM,
  ChargesCode.POST,
  ChargesCode.PREADCOM,
  ChargesCode.SEE72Z,
  ChargesCode.SEE77,
  ChargesCode.STAMP,
  ChargesCode.TELECHAR
];

export const AuthorisationIdentificationCodeOptions = [
  AuthorisationIdentification.ACCEPT,
  AuthorisationIdentification.DEBIT,
  AuthorisationIdentification.NEGOTIATE,
  AuthorisationIdentification.REIMBURSE,
  AuthorisationIdentification.REMITTED,
  AuthorisationIdentification.SEE79Z
];
