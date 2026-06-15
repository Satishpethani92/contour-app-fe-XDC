import {
  GeneralMessageState,
  Message,
  Parties,
  MessageDraft,
  DataWrapper,
  CommonMessageInfo,
  MessageStateType,
  LOCApplicationState,
  DraftActionArguments,
  MessageTypeState,
  AdviceOfDischargeMessageExtraProps,
  AdviceOfReimbursementMessageExtraProps,
  BillOfInstructionsMessageExtraProps,
  AdviceOfRefusalMessageExtraProps,
  NoticeOfDiscrepancyMessageExtraProps,
  AuthorisationToPayMessageExtraProps,
  RemittanceCode,
  CommonUIMessageData
} from 'src/types';
import { userService } from 'Services';
import { nameParser } from 'Pipes';
import { Option } from 'src/appv2/components/Form';
import { partiesToList } from 'src/appv2/utils/version';
import {
  draft,
  draftActionArgs,
  draftActionFlow,
  draftActionNext,
  draftIsReturned,
  draftReturnComment
} from 'src/appv2/utils/api/draft';
import { getIdentityDisplayNamefromMembershipSnapshot } from 'src/appv2/features/LetterOfCredit/api/transform';
import { toIsoString } from 'src/appv2/utils/moment';

export const messageToDraftDataState = (message: any): MessageDraft | null => {
  return (
    draft(message) && {
      flow: draftActionFlow(message),
      returned: draftIsReturned(message),
      returnReason: draftReturnComment(message),
      nextAction: draftActionNext(message),
      draftActionArgs: draftActionArgs(message)
    }
  );
};

export const getMessageTemplateExtraPropsToUI = (
  messageData: GeneralMessageState,
  type: MessageStateType
): CommonUIMessageData['props'] | undefined => {
  switch (type) {
    case MessageTypeState.GENERAL_MESSAGE_STATE: {
      return {
        message: messageData.body
      };
    }
    case MessageTypeState.ADVICE_OF_DISCHARGE: {
      const extraProps =
        messageData.props as AdviceOfDischargeMessageExtraProps['props'];
      return {
        amount: extraProps?.amountOfUtilisation,
        dateOfAdvice: extraProps?.dateOfAdviceOfPaymentAcceptanceNegotiation,
        message: extraProps?.additionalInformation
      };
    }
    case MessageTypeState.ADVICE_REIMBURSMENT_PAYMENT: {
      const extraProps =
        messageData.props as AdviceOfReimbursementMessageExtraProps['props'];
      return {
        totalAmountClaimed: extraProps?.totalAmountClaimed,
        amountReimbursed: extraProps?.amountReimbursed,
        reimbursementDueDate: extraProps?.date,
        senderCorrespondent: extraProps?.senderCorrespondent,
        receiverCorrespondent: extraProps?.receiverCorrespondent,
        beneficiaryBank: extraProps?.beneficiaryBank,
        senderToReceiverInformation: extraProps?.senderToReceiverInformation,
        message: extraProps?.additionalInformation
      };
    }
    case MessageTypeState.BILL_INSTRUCTIONS: {
      const extraProps =
        messageData.props as BillOfInstructionsMessageExtraProps['props'];
      return {
        message: extraProps?.accountToDebit,
        settlementMethod: extraProps?.settlementMethod,
        settlementAmount: extraProps?.amount
      };
    }
    case MessageTypeState.NOTICE_DISCREPANCY: {
      const extraProps =
        messageData.props as NoticeOfDiscrepancyMessageExtraProps['props'];
      return {
        message: '',
        principalAmount: extraProps?.principalAmountClaimed,
        additionalAmount: extraProps?.additionalAmountClaimed,
        noticeOfDiscrepancy: extraProps?.body,
        chargesToAdd: !!extraProps?.chargesAdded?.code,
        chargesCodeAddAmount: extraProps?.chargesAdded?.amount || '',
        chargesCodeAdd: extraProps?.chargesAdded?.code || [],
        detailsAdd: extraProps?.chargesAdded?.details || '',
        chargesToDeduct: !!extraProps?.chargesDeducted?.code,
        chargesCodeDeductAmount: extraProps?.chargesDeducted?.amount || '',
        chargesCodeDeduct: extraProps?.chargesDeducted?.code || [],
        detailsDeduct: extraProps?.chargesDeducted?.details || '',
        totalAmount: extraProps?.totalAmount,
        accountWithBank: extraProps.accountWithBank,
        senderToReceiverInformation: extraProps?.senderToReceiverInformation,
        lcRef: extraProps?.lcRef
      };
    }
    case MessageTypeState.AUTHORISATION_PAYMENT: {
      const extraProps =
        messageData.props as AuthorisationToPayMessageExtraProps['props'];
      return {
        message: extraProps?.additionalInformation || '',
        furtherIdentification: extraProps?.furtherIdentification,
        dateOfAdviceOfDiscrepancy: extraProps?.dateOfAdviceOfDiscrepancy,
        totalAmountAdvised: extraProps?.totalAmountAdvised,
        netAmount: extraProps?.netAmount,
        netAmountDate: extraProps?.netAmountDate,
        senderCorrespondent: extraProps?.senderCorrespondent,
        receiverCorrespondent: extraProps?.receiverCorrespondent,
        beneficiaryBank: extraProps?.beneficiaryBank,
        additionalInformation: extraProps?.additionalInformation,
        senderToReceiverCode: !!(
          extraProps?.senderToReceiverCode === RemittanceCode.RCB
        ),
        senderToReceiverInformation: extraProps?.senderToReceiverInformation,
        chargesToDeduct: !!extraProps?.chargedDeducted?.amount,
        chargesCodeDeductAmount: extraProps?.chargedDeducted?.amount || '',
        chargesCodeDeduct: extraProps?.chargedDeducted?.code || [],
        detailsDeduct: extraProps?.chargedDeducted?.details || '',
        lcRef: extraProps?.lcRef
      };
    }
    case MessageTypeState.ADVICE_REFUSAL: {
      const extraProps =
        messageData.props as AdviceOfRefusalMessageExtraProps['props'];
      return {
        message: extraProps.disposalOfDocuments.additionalInformation || '',
        senderReferenceNumber: extraProps.senderTrn,
        presentingBankReferenceNumber: extraProps.presentingBankRef,
        dateOfUtilisation: extraProps.dateOfUtilisation
          ? toIsoString(extraProps.dateOfUtilisation)
          : undefined,
        amountOfUtilisation: extraProps.amountOfUtilisation,
        chargesClaimed: extraProps.chargesClaimed,
        totalAmountClaimed: extraProps.totalAmountClaimed,
        claimDebitDate: extraProps.claimDebitDate
          ? toIsoString(extraProps.claimDebitDate)
          : undefined,
        accountWithBank: extraProps.accountWithBank,
        discrepancies: extraProps.discrepancies,
        disposalOfDocumentsCode: extraProps.disposalOfDocuments.code,
        additionalInformation:
          extraProps.disposalOfDocuments.additionalInformation,
        disposalOfDocumentsCodeAndInformation: `${
          extraProps.disposalOfDocuments.code
        }${
          extraProps.disposalOfDocuments.additionalInformation
            ? ` -  ${extraProps.disposalOfDocuments.additionalInformation}`
            : ''
        }`
      };
    }
  }
};

/**
 * @note The list is already sorted by sequence number and sequence number of the initial message(0) is used here to differentiate between messages from the same thread
 * if it is the initial send message or not, the fallback is the message list index of 0.
 */

export const getCommonMessageInfo = (
  message: Message<GeneralMessageState>['message'],
  index: number,
  type: MessageStateType
): CommonMessageInfo => {
  const rawMessageData = (message._data ??
    message.drafts?.[0]?._data.message) as GeneralMessageState & {
    authorName?: string;
    recipientNames?: string[];
    participantNames?: string[];
  };
  const messageData = {
    ...rawMessageData,
    author: rawMessageData.author ?? rawMessageData.authorName,
    recipients: Array.isArray(rawMessageData.recipients)
      ? rawMessageData.recipients
      : rawMessageData.recipientNames ?? [],
    participants: Array.isArray(rawMessageData.participants)
      ? rawMessageData.participants
      : rawMessageData.participantNames ?? []
  } as GeneralMessageState;
  return {
    attachmentsToUI: messageData.attachments || [],
    draftData: messageToDraftDataState(message),
    UIMessageData: {
      ...messageData,
      props: getMessageTemplateExtraPropsToUI(messageData, type)
    },
    isInitialRequestMessage: messageData.sequenceNumber === 0 || index === 0
  };
};

export const getMessageInfo = (
  message: Message<GeneralMessageState>,
  index: number
): Message<GeneralMessageState> => {
  return {
    ...message,
    ...getCommonMessageInfo(message.message, index, message.messageType)
  };
};

export const transformMessagesByState = (
  message: Message<GeneralMessageState>[]
): Message<GeneralMessageState>[] => {
  return message.map((m, i) => {
    return getMessageInfo(m, i);
  });
};

export const getThreadDpLinId = (messages: Message<GeneralMessageState>[]) => {
  let threadDpLinearId = undefined;
  if (messages.length > 0) {
    if (messages[0].message.drafts?.length) {
      threadDpLinearId =
        messages[0].message.drafts[0]._data.message.p2pLinId?.id;
    } else if (messages[0].message._data) {
      threadDpLinearId = messages[0].message._data.p2pLinId?.id;
    }
  }
  return threadDpLinearId;
};

export const getLcReceivers = (
  parties: Parties,
  extraPartyList?: Parties
): Option[] => {
  const myIdentity = userService.getIdentity();
  const receiverSet = new Set(partiesToList(parties));

  if (extraPartyList && Array.isArray(extraPartyList)) {
    extraPartyList
      .filter(party => !!party)
      .forEach(party => receiverSet.add(party));
  }

  // don't show myself on the receiver list
  if (myIdentity) {
    receiverSet.delete(myIdentity);
  }

  return [...Array.from(receiverSet)].reduce((result: Option[], party: any) => {
    if (typeof party === 'string') {
      result.push({
        value: party,
        label: nameParser.beautify(party)
      });
    }
    return result;
  }, []);
};

export const getRecipientsDisplayName = (
  locApp: DataWrapper<LOCApplicationState, object, DraftActionArguments>,
  party: string
) => getIdentityDisplayNamefromMembershipSnapshot(locApp, party);
