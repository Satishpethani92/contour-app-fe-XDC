export const GUARANTEE_DRAFT_FLOW = {
  // Issuance
  SUBMIT_GUARANTEE: 'GuaranteeFlow/SubmitGuarantee',
  ACCEPT_PROPOSAL: 'GuaranteeFlow/AcceptProposal',
  REJECT_PROPOSAL: 'GuaranteeFlow/RejectProposal',
  ISSUE_GUARANTEE: 'GuaranteeFlow/IssueGuarantee',
  RETURN_GUARANTEE: 'GuaranteeFlow/ReturnGuarantee',
  ADVISE_GUARANTEE: 'GuaranteeFlow/AdviseGuarantee',
  REJECT_ADVISORY: 'GuaranteeFlow/RejectAdvisory',

  // Extension
  REQUEST_EXTENSION: 'GuaranteeFlow/RequestExtension',
  APPLICANT_ACCEPT_EXTENSION: 'GuaranteeFlow/ApplicantAcceptExtension',
  APPLICANT_REJECT_EXTENSION: 'GuaranteeFlow/ApplicantRejectExtension',
  ACCEPT_EXTENSION: 'GuaranteeFlow/AcceptExtension',
  REJECT_EXTENSION: 'GuaranteeFlow/RejectExtension'
};

export const CLAIM_DRAFT_FLOW = {
  CREATE_CLAIM: 'ClaimFlow/CreateClaim',
  RESUBMIT_CLAIM: 'ClaimFlow/ResubmitClaim',
  ADVISE_CLAIM: 'ClaimFlow/AdviseClaim',
  ADVISOR_RETURN_CLAIM: 'ClaimFlow/AdvisorReturnClaim',
  SETTLE_CLAIM: 'ClaimFlow/SettleClaim',
  ISSUER_RETURN_CLAIM: 'ClaimFlow/IssuerReturnClaim'
};
