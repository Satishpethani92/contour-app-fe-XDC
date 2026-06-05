import { P2PConversion } from 'Convert';
import { get } from 'lodash';
import { userService } from 'src/app/services/user.service';
import { getAllParticipants } from 'src/appv2/utils/api/p2p';

export function toForm(data) {
  const nodeIdentityParticipants = getAllParticipants(data);
  let formdata = {
    author: data.author,
    body: data.body,
    participants: data.participants,
    recipients:
      (data.recipients &&
        P2PConversion.getParticipantOptions(data.recipients)) ||
      null,
    to:
      (nodeIdentityParticipants &&
        P2PConversion.getAllParticipants(nodeIdentityParticipants)) ||
      null,
    subject: data.subject,
    threadId: (data.threadId && data.threadId.id) || null,
    wipId: data.wipId,
    isReplyWip: data.isReplyWip,
    props: data,

    action: data.action,
    isDraft: !!data.isDraft
  };

  return formdata;
}

export function toFromAdviceOfRefusal(data) {
  let formdata = {
    ...toForm(data),
    props: {
      senderTrn: get(data, 'props.senderTrn'),
      presentingBankRef: get(data, 'props.presentingBankRef'),
      dateOfUtilisation: get(data, 'props.dateOfUtilisation'),
      amountOfUtilisation: get(data, 'props.amountOfUtilisation'),
      chargesClaimed: get(data, 'props.chargesClaimed'),
      totalAmountClaimed: get(data, 'props.totalAmountClaimed'),
      claimDebitDate: get(data, 'props.claimDebitDate'),
      accountWithBank: get(data, 'props.accountWithBank'),
      discrepancies: get(data, 'props.discrepancies'),
      disposalOfDocuments: get(data, 'props.disposalOfDocuments')
    }
  };

  return formdata;
}

export function toFormAdviceOfDischarge(data) {
  let formdata = {
    ...toForm(data),
    props: {
      senderTrn: data.props.senderTrn,
      presentingBankRef: data.props.presentingBankRef,
      dateOfAdviceOfPaymentAcceptanceNegotiation:
        data.props.dateOfAdviceOfPaymentAcceptanceNegotiation,
      amountOfUtilisation: data.props.amountOfUtilisation,
      additionalInformation: data.props.additionalInformation
    }
  };

  return formdata;
}

export function toFormAdviceOfReimbursement(data) {
  let formdata = {
    ...toForm(data),
    props: {
      senderTrn: data.props.senderTrn,
      presentingBankRef: data.props.presentingBankRef,
      totalAmountClaimed: data.props.totalAmountClaimed,
      date: data.props.date,
      amountReimbursed: data.props.amountReimbursed,
      senderCorrespondent: data.props.senderCorrespondent,
      receiverCorrespondent: data.props.receiverCorrespondent,
      beneficiaryBank: data.props.beneficiaryBank,
      senderToReceiverCode: data.props.senderToReceiverCode,
      senderToReceiverInformation: data.props.senderToReceiverInformation,
      additionalInformation: data.props.additionalInformation
    }
  };

  return formdata;
}

export function toFormAdviceOfRefusal(data) {
  const formdata = {
    ...toForm(data),
    props: {
      senderTrn: get(data, 'props.senderTrn'),
      presentingBankRef: get(data, 'props.presentingBankRef'),
      dateOfUtilisation: get(data, 'props.dateOfUtilisation'),
      amountOfUtilisation: get(data, 'props.amountOfUtilisation'),
      chargesClaimed: get(data, 'props.chargesClaimed'),
      totalAmountClaimed: get(data, 'props.totalAmountClaimed'),
      claimDebitDate: get(data, 'props.claimDebitDate'),
      accountWithBank: get(data, 'props.accountWithBank'),
      discrepancies: get(data, 'props.discrepancies'),
      disposalOfDocuments: get(data, 'props.disposalOfDocuments')
    }
  };

  return formdata;
}

export function toFormAuthorisationToPay(data) {
  let formdata = {
    ...toForm(data),
    props: {
      lcRef: data.props.lcRef,
      presentingBankRef: data.props.presentingBankRef,
      furtherIdentification: data.props.furtherIdentification,
      dateOfAdviceOfDiscrepancy: data.props.dateOfAdviceOfDiscrepancy,
      totalAmountAdvised: data.props.totalAmountAdvised,
      chargedDeducted: !!data.props.chargedDeducted,
      amount:
        (data.props.chargedDeducted && data.props.chargedDeducted.amount) ||
        '0 USD',
      code:
        (data.props.chargedDeducted && data.props.chargedDeducted.code) || [],
      details:
        (data.props.chargedDeducted && data.props.chargedDeducted.details) ||
        '',
      netAmountDate: data.props.netAmountDate,
      netAmount: data.props.netAmount,
      senderCorrespondent: data.props.senderCorrespondent,
      receiverCorrespondent: data.props.receiverCorrespondent,
      beneficiaryBank: data.props.beneficiaryBank,
      senderToReceiverInformation: data.props.senderToReceiverInformation,
      additionalInformation: data.props.additionalInformation,
      senderToReceiverCode: data.props.senderToReceiverCode
    }
  };

  return formdata;
}

export function toFormBillInstructions(data) {
  let formdata = {
    ...toForm(data),
    props: {
      settlementMethod: data.props.settlementMethod,
      amount: data.props.amount,
      accountToDebit: data.props.accountToDebit,
      otherInstructions: data.props.otherInstructions
    }
  };

  return formdata;
}

export function toFormNoticeOfDiscrepancy(data) {
  let formdata = {
    ...toForm(data),
    props: {
      senderTrn: data.props.senderTrn,
      lcRef: data.props.lcRef,
      principalAmountClaimed: data.props.principalAmountClaimed,
      additionalAmountClaimed: data.props.additionalAmountClaimed,
      chargesDeducted: !!data.props.chargesDeducted,
      amountDeducted:
        (data.props.chargesDeducted && data.props.chargesDeducted.amount) ||
        '0 USD',
      codeDeducted:
        (data.props.chargesDeducted && data.props.chargesDeducted.code) || [],
      detailsDeducted:
        (data.props.chargesDeducted && data.props.chargesDeducted.details) ||
        '',
      chargesAdded: !!data.props.chargesAdded,
      amountAdded:
        (data.props.chargesAdded && data.props.chargesAdded.amount) || '0 USD',
      codeAdded:
        (data.props.chargesAdded && data.props.chargesAdded.code) || [],
      detailsAdded:
        (data.props.chargesAdded && data.props.chargesAdded.details) || '',
      totalAmount: data.props.totalAmount,
      accountWithBank: data.props.accountWithBank,
      senderToReceiverInformation: data.props.senderToReceiverInformation,
      informationCode: data.props.informationCode,
      body: data.props.body,
      attachments: data.props.attachments
    }
  };

  return formdata;
}

export function toFormWip(data, isReplyWip = false) {
  const wip = data.data;
  const participants = wip.recipients.concat(userService.getIdentity());
  let formdata = {
    message: {
      wip: {
        body: wip.body,
        props: wip.props,
        creationTime: data.recordAt,
        participants,
        recipients: wip.recipients,
        to:
          (participants && P2PConversion.getAllParticipants(participants)) ||
          null,
        subject: wip.subject,
        formType: wip.formType,
        wipId: wip.wipId,
        threadId: {
          id: wip.threadId
        },
        isReplyWip
      }
    }
  };

  return formdata;
}

export function fromForm(data, isWip = false) {
  let convertedData = {
    subject: data.subject,
    body: data.body || '',
    recipients: data.recipients.map(item => {
      return item.value;
    }),
    ...(data.attachments && { attachments: data.attachments })
  };
  if (isWip) {
    convertedData = {
      ...convertedData,
      formType: data.currentForm.value
    };
  }

  return convertedData;
}

export function fromFormAdviceOfDischarge(data, isWip = false) {
  let convertedData = {
    ...fromForm(data, isWip),
    props: {
      senderTrn: '',
      presentingBankRef: '',
      dateOfAdviceOfPaymentAcceptanceNegotiation:
        data.props.dateOfAdviceOfPaymentAcceptanceNegotiation,
      amountOfUtilisation: data.props.amountOfUtilisation,
      additionalInformation: data.props.additionalInformation
    }
  };

  return convertedData;
}

export function fromFormAdviceOfReimbursement(data, isWip = false) {
  let convertedData = {
    ...fromForm(data, isWip),
    props: {
      senderTrn: '',
      presentingBankRef: '',
      totalAmountClaimed: data.props.totalAmountClaimed,
      date: data.props.date,
      amountReimbursed: data.props.amountReimbursed,
      senderCorrespondent: data.props.senderCorrespondent,
      receiverCorrespondent: data.props.receiverCorrespondent,
      beneficiaryBank: data.props.beneficiaryBank,
      senderToReceiverCode: data.props.senderToReceiverCode,
      senderToReceiverInformation: data.props.senderToReceiverInformation,
      additionalInformation: data.props.additionalInformation
    }
  };

  return convertedData;
}

export function fromFormAdviceOfRefusal(data, isWip = false) {
  return {
    ...fromForm(data, isWip),
    props: {
      senderTrn: get(data, 'props.senderTrn', ''),
      presentingBankRef: get(data, 'props.presentingBankRef', ''),
      dateOfUtilisation: get(data, 'props.dateOfUtilisation'),
      amountOfUtilisation: get(data, 'props.amountOfUtilisation'),
      chargesClaimed: get(data, 'props.chargesClaimed'),
      totalAmountClaimed: get(data, 'props.totalAmountClaimed'),
      claimDebitDate: get(data, 'props.claimDebitDate'),
      accountWithBank: get(data, 'props.accountWithBank'),
      discrepancies: get(data, 'props.discrepancies'),
      disposalOfDocuments: get(data, 'props.disposalOfDocuments')
    }
  };
}

export function fromFormAuthorisationToPay(data, lcRef, isWip = false) {
  let props = {
    lcRef: lcRef,
    presentingBankRef: '',
    furtherIdentification: data.props.furtherIdentification,
    dateOfAdviceOfDiscrepancy: data.props.dateOfAdviceOfDiscrepancy,
    totalAmountAdvised: data.props.totalAmountAdvised,
    netAmountDate: data.props.netAmountDate,
    netAmount: data.props.netAmount,
    senderCorrespondent: data.props.senderCorrespondent,
    receiverCorrespondent: data.props.receiverCorrespondent,
    beneficiaryBank: data.props.beneficiaryBank,
    senderToReceiverInformation: data.props.senderToReceiverInformation,
    additionalInformation: data.props.additionalInformation,
    senderToReceiverCode: data.props.senderToReceiverCode
  };

  if (data.props.chargedDeducted) {
    props = {
      ...props,
      chargedDeducted: {
        amount: data.props.amount,
        code: data.props.code,
        details: data.props.details
      }
    };
  }

  let convertedData = {
    ...fromForm(data, isWip),
    props
  };

  return convertedData;
}

export function fromFormBillInstructions(data, isWip = false) {
  let convertedData = {
    ...fromForm(data, isWip),
    props: {
      settlementMethod: data.props.settlementMethod,
      amount: data.props.amount,
      accountToDebit: data.props.accountToDebit,
      otherInstructions: data.props.otherInstructions
    }
  };

  return convertedData;
}

export function fromFormNoticeOfDiscrepancy(data, lcRef, isWip = false) {
  let props = {
    senderTrn: '',
    lcRef: lcRef,
    principalAmountClaimed: data.props.principalAmountClaimed,
    additionalAmountClaimed: data.props.additionalAmountClaimed,
    totalAmount: data.props.totalAmount,
    accountWithBank: data.props.accountWithBank,
    senderToReceiverInformation: data.props.senderToReceiverInformation,
    informationCode: [],
    body: data.props.body,
    attachments: []
  };

  if (data.props.chargesDeducted) {
    props = {
      ...props,
      chargesDeducted: {
        amount: data.props.amountDeducted,
        code: data.props.codeDeducted,
        details: data.props.detailsDeducted
      }
    };
  }

  if (data.props.chargesAdded) {
    props = {
      ...props,
      chargesAdded: {
        amount: data.props.amountAdded,
        code: data.props.codeAdded,
        details: data.props.detailsAdded
      }
    };
  }

  let convertedData = {
    ...fromForm(data, isWip),
    props
  };

  return convertedData;
}
