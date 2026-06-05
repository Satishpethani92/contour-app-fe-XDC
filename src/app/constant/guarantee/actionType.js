export const GUARANTEE_ACTION_TYPE = {
  // for all roles
  RESET_FORM: 'issuance/resetForm',

  // for applicant
  SAVE_DRAFT: 'issuance/saveDraft',
  REQUEST_ISSUANCE: 'issuance/requestIssuance',
  PROPOSE: 'issuance/propose',

  // for beneficiary
  ENDORSE: 'issuance/endorse',
  RETURN_TO_APPLICANT_BY_BENEFICIARY: 'issuance/returnToApplicantByBeneficiary',

  // for issuing bank
  ISSUE_AND_ADVISE: 'issuance/issueAndAdvise',
  ISSUE: 'issuance/issue',
  RETURN_TO_APPLICANT_BY_ISSUING_BANK:
    'issuance/returnToApplicantByIssuingBank',

  // for advising bank
  ADVISE_WITH_CONFIRMATION: 'issuance/adviseWithConfirmation',
  ADVISE_WITHOUT_CONFIRMATION: 'issuance/adviseWithoutConfirmation',
  REJECT_BY_ADVISING_BANK: 'issuance/rejectByAdvisingBank'
};

export const GUARANTEE_CLAIM_ACTION_TYPE = {
  // for beneficiary
  MOVE_TO_CLAIM: 'claim/moveToClaim',
  RESET_FORM: 'claim/resetForm',
  REQUEST_CLAIM: 'claim/requestClaim',
  RESUBMIT_CLAIM: 'claim/resubmit',

  // for issuing bank
  SETTLE: 'claim/settle',
  SETTLE_WITH_PAYMENT_DUE_DATE: 'claim/settleWithPaymentDueDate',
  RETURN_BY_ISSUING_BANK: 'claim/returnByIssuingBank',

  // for advising bank
  HONOUR: 'claim/honour',
  RETURN_BY_ADVISING_BANK: 'claim/returnByAdvising'
};

export const GUARANTEE_EXTENSION_ACTION_TYPE = {
  // for applicant
  ACCEPT_BY_APPLICANT: 'extension/acceptByApplicant',
  REJECT_BY_APPLICANT: 'extension/rejectByApplicant',

  // for beneficiary
  MOVE_TO_EXTENSION: 'extension/moveToExtension',
  REQUEST_EXTENSION: 'extension/requestExtension',

  // for issuing bank
  ACCEPT_BY_ISSUING_BANK: 'extension/acceptByIssuingBank',
  REJECT_BY_ISSUING_BANK: 'extension/rejectByIssuingBank',

  // for advising bank
  ADD_CONFIRMATION: 'extension/addConfirmation',
  REJECT_CONFIRMATION: 'extension/rejectConfirmation'
};
