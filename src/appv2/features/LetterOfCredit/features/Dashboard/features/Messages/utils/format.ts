import { TFunction } from 'react-i18next';
import {
  presentationLocRef,
  presentationSequenceNumber,
  presentationStateId
} from 'src/appv2/utils/api/presentationState';
import {
  AdviceOfDischargeMessageExtraProps,
  AdviceOfRefusalMessageExtraProps,
  AdviceOfReimbursementMessageExtraProps,
  AuthorisationToPayMessageExtraProps,
  BillOfInstructionsMessageExtraProps,
  DataWrapper,
  DcCancellationMessageRequest,
  DemandPresentationState,
  GeneralMessageRequest,
  GeneralMessageState,
  GetMessageTemplateRequestResponse,
  MessageRequest,
  NoticeOfDiscrepancyMessageExtraProps,
  RemittanceCode,
  TypesOfMessages,
  TypesOfMessagesType
} from 'src/types';
import {
  AdviceOfDischargeMessageTemplateFields,
  AdviceOfRefusalFields,
  AdviceOfReimbursementTemplateFields,
  AuthorisationToPayFields,
  BillingMessageTemplateFields,
  CreateMessageFields,
  CreateMessageTemplateType,
  NoticeOfDiscrepancyFields
} from 'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages/redux';
import {
  DateTimeFormat,
  dateTimeToTimestamp,
  formatDateTime
} from 'src/appv2/utils/moment';
import { isNotEmpty } from 'src/appv2/utils/validation';

export type VersionOption = {
  id?: string;
  type: TypesOfMessagesType;
  label: string;
  shortLabel?: string;
  dpLocRef?: string;
};

export const generateVersionOptions = (
  presentations: DataWrapper<DemandPresentationState>[],
  hasAmendments: boolean,
  t: TFunction
) => {
  const options: VersionOption[] = [
    {
      id: '0',
      type: TypesOfMessages.DOCUMENTARY_CREDIT,
      label: t('documentaryCredit'),
      shortLabel: t('threads', { context: 'draftDcShortLabel' })
    }
  ];

  if (hasAmendments) {
    options.unshift({
      id: '1',
      type: TypesOfMessages.AMENDMENT,
      label: t('amendment')
    });
  }

  if (presentations.length > 0) {
    const p = presentations.map(
      presentation =>
        ({
          id: presentationStateId(presentation),
          type: TypesOfMessages.DEMAND_PRESENTATION,
          label: t('presentationSequence', {
            sequence: presentationSequenceNumber(presentation)
          }),
          dpLocRef: presentationLocRef(presentation)
        } as VersionOption)
    );

    options.unshift(...p);
  }

  return options;
};

export const formatGeneralMessageRequest = (
  request: CreateMessageFields<CreateMessageTemplateType>,
  uuid: string,
  versionType: TypesOfMessagesType,
  dpLinId?: string
): MessageRequest<GeneralMessageRequest> => {
  const { subject, to, message } = request;
  return {
    appLinId: uuid,
    p2pType: versionType,
    dpLinId,
    subject,
    recipients: to.map(item => item.value),
    body: message,
    skipApprovalProcess: request.skipApprovalProcess,
    productAccess: request.productAccess
  };
};

export const formatDcCancellationMessageRequest = (
  request: CreateMessageFields<CreateMessageTemplateType>
): DcCancellationMessageRequest => {
  const { message, subjectI18Key } = request;
  return {
    subject: subjectI18Key,
    body: message
  };
};

export const formatAdviceOfDischargeMessageRequest = (
  request: CreateMessageFields<CreateMessageTemplateType>,
  uuid: string,
  versionType: TypesOfMessagesType,
  dpLinId?: string
): MessageRequest<AdviceOfDischargeMessageExtraProps> => {
  const { subjectI18Key, to, message, amount, dateOfAdvice } =
    request as CreateMessageFields<AdviceOfDischargeMessageTemplateFields>;
  return {
    subject: subjectI18Key,
    body: '',
    appLinId: uuid,
    p2pType: versionType,
    dpLinId,
    recipients: to.map(item => item.value),
    skipApprovalProcess: request.skipApprovalProcess,
    productAccess: request.productAccess,
    props: {
      additionalInformation: message,
      amountOfUtilisation: amount,
      dateOfAdviceOfPaymentAcceptanceNegotiation: formatDateTime(
        dateOfAdvice,
        DateTimeFormat.ShortDate
      ),
      presentingBankRef: '',
      senderTrn: ''
    }
  };
};

export const formatAdviceOfReimbursementMessageRequest = (
  request: CreateMessageFields<CreateMessageTemplateType>,
  uuid: string,
  versionType: TypesOfMessagesType,
  dpLinId?: string
): MessageRequest<AdviceOfReimbursementMessageExtraProps> => {
  const {
    subjectI18Key,
    to,
    message,
    reimbursementDueDate,
    totalAmountClaimed,
    amountReimbursed,
    senderCorrespondent,
    receiverCorrespondent,
    beneficiaryBank,
    senderToReceiverInformation
  } = request as CreateMessageFields<AdviceOfReimbursementTemplateFields>;
  return {
    subject: subjectI18Key,
    body: '',
    appLinId: uuid,
    p2pType: versionType,
    dpLinId,
    recipients: to.map(item => item.value),
    skipApprovalProcess: request.skipApprovalProcess,
    productAccess: request.productAccess,
    props: {
      additionalInformation: message,
      totalAmountClaimed,
      amountReimbursed,
      date: formatDateTime(reimbursementDueDate, DateTimeFormat.ShortDate),
      senderCorrespondent,
      receiverCorrespondent,
      beneficiaryBank,
      senderToReceiverCode: null,
      senderToReceiverInformation,
      presentingBankRef: '',
      senderTrn: ''
    }
  };
};

export const formatBillingInstructionsMessageRequest = (
  request: CreateMessageFields<CreateMessageTemplateType>,
  uuid: string,
  versionType: TypesOfMessagesType,
  dpLinId?: string
): MessageRequest<BillOfInstructionsMessageExtraProps> => {
  const { subjectI18Key, to, message, settlementAmount, settlementMethod } =
    request as CreateMessageFields<BillingMessageTemplateFields>;
  return {
    subject: subjectI18Key,
    body: '',
    appLinId: uuid,
    p2pType: versionType,
    dpLinId,
    recipients: to.map(item => item.value),
    skipApprovalProcess: request.skipApprovalProcess,
    productAccess: request.productAccess,
    props: {
      accountToDebit: message,
      amount: settlementAmount,
      settlementMethod,
      otherInstructions: ''
    }
  };
};

export const formatAdviceOfRefusalMessageRequest = (
  request: CreateMessageFields<CreateMessageTemplateType>,
  uuid: string,
  versionType: TypesOfMessagesType,
  dpLinId?: string
): MessageRequest<AdviceOfRefusalMessageExtraProps> => {
  const {
    subjectI18Key,
    to,
    senderReferenceNumber,
    presentingBankReferenceNumber,
    dateOfUtilisation,
    amountOfUtilisation,
    chargesClaimed,
    totalAmountClaimed,
    claimDebitDate,
    accountWithBank,
    discrepancies,
    disposalOfDocumentsCode,
    additionalInformation
  } = request as CreateMessageFields<AdviceOfRefusalFields>;
  return {
    subject: subjectI18Key,
    body: '',
    appLinId: uuid,
    p2pType: versionType,
    dpLinId,
    recipients: to.map(item => item.value),
    skipApprovalProcess: request.skipApprovalProcess,
    productAccess: request.productAccess,
    props: {
      senderTrn: senderReferenceNumber,
      presentingBankRef: presentingBankReferenceNumber,
      dateOfUtilisation: dateTimeToTimestamp(dateOfUtilisation),
      amountOfUtilisation,
      chargesClaimed,
      totalAmountClaimed,
      claimDebitDate: dateTimeToTimestamp(claimDebitDate),
      accountWithBank,
      discrepancies,
      disposalOfDocuments: {
        code: disposalOfDocumentsCode,
        additionalInformation: additionalInformation || ''
      }
    }
  };
};

export const formatAuthorisationToPayMessageRequest = (
  request: CreateMessageFields<CreateMessageTemplateType>,
  uuid: string,
  versionType: TypesOfMessagesType,
  dpLinId?: string,
  dpLocRef?: string
): MessageRequest<AuthorisationToPayMessageExtraProps> => {
  const {
    subjectI18Key,
    to,
    furtherIdentification,
    dateOfAdviceOfDiscrepancy,
    totalAmountAdvised,
    netAmount,
    netAmountDate,
    senderCorrespondent,
    receiverCorrespondent,
    beneficiaryBank,
    additionalInformation,
    senderToReceiverInformation,
    senderToReceiverCode,
    chargesToDeduct,
    chargesCodeDeductAmount,
    chargesCodeDeduct,
    detailsDeduct
  } = request as CreateMessageFields<AuthorisationToPayFields>;
  return {
    subject: subjectI18Key,
    body: '',
    appLinId: uuid,
    p2pType: versionType,
    dpLinId,
    recipients: to.map(item => item.value),
    skipApprovalProcess: request.skipApprovalProcess,
    productAccess: request.productAccess,
    props: {
      lcRef: dpLocRef,
      presentingBankRef: '',
      furtherIdentification,
      dateOfAdviceOfDiscrepancy,
      totalAmountAdvised: isNotEmpty(totalAmountAdvised)
        ? totalAmountAdvised
        : undefined,
      netAmountDate,
      netAmount,
      senderCorrespondent,
      receiverCorrespondent,
      beneficiaryBank,
      additionalInformation,
      senderToReceiverCode: senderToReceiverCode
        ? RemittanceCode.RCB
        : undefined,
      senderToReceiverInformation,
      chargedDeducted: chargesToDeduct
        ? {
            amount: chargesCodeDeductAmount,
            code: chargesCodeDeduct,
            details: detailsDeduct
          }
        : undefined
    }
  };
};

export const formatNoticeOfDiscrepancyMessageRequest = (
  request: CreateMessageFields<CreateMessageTemplateType>,
  uuid: string,
  versionType: TypesOfMessagesType,
  dpLinId?: string,
  dpLocRef?: string
): MessageRequest<NoticeOfDiscrepancyMessageExtraProps> => {
  const {
    subjectI18Key,
    to,
    accountWithBank,
    additionalAmount,
    principalAmount,
    totalAmount,
    chargesToAdd,
    chargesCodeAddAmount,
    chargesCodeAdd,
    detailsAdd,
    chargesToDeduct,
    chargesCodeDeductAmount,
    chargesCodeDeduct,
    detailsDeduct,
    senderToReceiverInformation,
    noticeOfDiscrepancy
  } = request as CreateMessageFields<NoticeOfDiscrepancyFields>;
  return {
    subject: subjectI18Key,
    body: '',
    appLinId: uuid,
    p2pType: versionType,
    dpLinId,
    recipients: to.map(item => item.value),
    skipApprovalProcess: request.skipApprovalProcess,
    productAccess: request.productAccess,
    props: {
      accountWithBank,
      additionalAmountClaimed: additionalAmount,
      principalAmountClaimed: principalAmount,
      totalAmount,
      senderTrn: '',
      senderToReceiverInformation,
      lcRef: dpLocRef,
      body: noticeOfDiscrepancy,
      chargesAdded: chargesToAdd
        ? {
            amount: chargesCodeAddAmount,
            code: chargesCodeAdd,
            details: detailsAdd
          }
        : undefined,
      chargesDeducted: chargesToDeduct
        ? {
            amount: chargesCodeDeductAmount,
            code: chargesCodeDeduct,
            details: detailsDeduct
          }
        : undefined
    }
  };
};

export const formatDraftMessagePayload = (
  draftActionArgs: GeneralMessageState | undefined,
  threadId: string,
  formattedRequest: GetMessageTemplateRequestResponse['request']
) => {
  return {
    ...draftActionArgs,
    ...formattedRequest.args,
    threadId: threadId,
    linearId: draftActionArgs?.linearId.id,
    appLinId: draftActionArgs?.appLinId?.id,
    p2pLinId: draftActionArgs?.p2pLinId?.id
  };
};
