import { BankCharges } from './types';

export const PresentationDetails = {
  amountDrawn: 'presentationDetails:amountDrawn',
  presentationDate: 'presentationDetails:presentationDate',
  maturityDate: 'presentationDetails:maturityDate',
  nominatedBank: 'presentationDetails:presentTo',
  nominatedBankAddress: 'presentationDetails:presentToAddress',
  nominatedBankRefNo: 'presentationDetails:presentToRef',
  presentThrough: 'presentationDetails:presentThrough',
  presentThroughAddress: 'presentationDetails:presentThroughAddress',
  presentThroughRefNo: 'presentationDetails:presentThroughRef'
} as const;

export const BeneficiaryCoverLetter = {
  instructions: 'beneficiary:instructions',
  additionalInstructions: 'beneficiary:additionalInstructions',
  checkingRequired: 'beneficiary:checkingRequired',
  debitAccount: 'beneficiary:debitAccount',
  proceedAccount: 'beneficiary:proceedAccount',
  exchangeContract: 'beneficiary:exchangeContract',
  otherProceeds: 'beneficiary:otherProceeds'
} as const;

export const BankCoverLetter = {
  principalAmount: '{{bank}}:principal:amount',
  principalAmountDate: '{{bank}}:principal:date',
  additionalAmount: '{{bank}}:additionalAmount',
  charges: '{{bank}}:charges',
  chargesToBeAddedAmount: '{{bank}}:chargesToBe:added:amount',
  chargesToBeAddedCode: '{{bank}}:chargesToBe:added:code',
  chargesToBeAddedDetails: '{{bank}}:chargesToBe:added:details',
  chargesToBeDeductedAmount: '{{bank}}:chargesToBe:deducted:amount',
  chargesToBeDeductedCode: '{{bank}}:chargesToBe:deducted:code',
  chargesToBeDeductedDetails: '{{bank}}:chargesToBe:deducted:details',
  totalAmount: '{{bank}}:total:amount',
  totalAmountDate: '{{bank}}:total:date',
  remittanceBank: '{{bank}}:remittanceBank',
  remittanceInformation: '{{bank}}:remittanceInformation',
  remittanceCode: '{{bank}}:remittanceCode',
  remittanceDetails: '{{bank}}:remittanceDetails',
  additionalDetails: '{{bank}}:additionalDetails'
} as const;

export const BankChargesSubField = {
  Amount: {
    [BankCharges.Add]: BankCoverLetter.chargesToBeAddedAmount,
    [BankCharges.Deduct]: BankCoverLetter.chargesToBeDeductedAmount
  },
  Code: {
    [BankCharges.Add]: BankCoverLetter.chargesToBeAddedCode,
    [BankCharges.Deduct]: BankCoverLetter.chargesToBeDeductedCode
  },
  Detail: {
    [BankCharges.Add]: BankCoverLetter.chargesToBeAddedDetails,
    [BankCharges.Deduct]: BankCoverLetter.chargesToBeDeductedDetails
  }
};

export const Document = {
  notAvailable: '{{document}}:notAvailable',
  transferMode: '{{document}}:transferMode',
  transferModeName: '{{document}}:transferMode:name',
  transferModeReferences: '{{document}}:transferMode:references',
  upload: '{{document}}:upload',
  dateOfShipment: '{{document}}:dateOfShipment',
  transportDocumentId: '{{document}}:transportDocumentId',
  transportDocumentPortOfLoading: '{{document}}:portOfLoading',
  transportDocumentPortOfDischarge: '{{document}}:portOfDischarge',
  invoiceNumber: '{{document}}:invoiceNumber',
  invoiceDate: '{{document}}:invoiceDate',
  invoiceAmount: '{{document}}:invoiceAmount',
  invoiceGoods: '{{document}}:invoiceGoods',
  invoiceWeight: '{{document}}:invoiceWeight'
};

export const Declaration = {
  noticeOfCompleteness: 'declaration:noticeOfCompleteness'
};

export const Others = {
  draftComment: 'draftComment',
  returnReason: 'returnReason',
  paymentDueDate: 'paymentDueDate'
};
