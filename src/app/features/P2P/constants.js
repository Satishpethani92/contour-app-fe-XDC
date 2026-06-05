const GeneralMessageOption = {
  value: 'GeneralMessageState',
  label: 'features.P2P.formOptions.common.option.generalMessage',
  permittedAuthors: ['all']
};

const ALL_BANKS = [
  'issuer',
  'confirmingBank',
  'advisingBank',
  'dpNominatedBank'
];

export const FORM_OPTIONS = {
  DOCUMENTARY_CREDIT: [
    GeneralMessageOption,
    {
      value: 'LCCancellationMessageState',
      label: 'features.P2P.formOptions.dc.option.requestForCancellation',
      permittedAuthors: ['applicant', 'beneficiary']
    }
  ],
  DEMAND_PRESENTATION: [
    GeneralMessageOption,
    {
      value: 'AdviceOfDischargeMessageState',
      label: 'features.P2P.formOptions.dp.option.adviceOfDischarge',
      permittedAuthors: ALL_BANKS
    },
    {
      value: 'AdviceOfReimbursementMessageState',
      label:
        'features.P2P.formOptions.dp.option.adviceOfReimbursementOrPayment',
      permittedAuthors: ALL_BANKS
    },
    {
      value: 'AuthorisationToPayMessageState',
      label:
        'features.P2P.formOptions.dp.option.authorisationToPayAcceptOrNegotiate',
      permittedAuthors: ALL_BANKS
    },
    {
      value: 'BillInstructionsMessageState',
      label: 'features.P2P.formOptions.dp.option.billInstructions',
      permittedAuthors: ['applicant']
    },
    {
      value: 'NODMessageState',
      label: 'features.P2P.formOptions.dp.option.noticeOfDiscrepancy',
      permittedAuthors: ALL_BANKS
    },
    {
      value: 'AORMessageState',
      label: 'features.P2P.formOptions.dp.option.adviceOfRefusal',
      permittedAuthors: ALL_BANKS
    }
  ],
  AMENDMENT: [GeneralMessageOption]
};
