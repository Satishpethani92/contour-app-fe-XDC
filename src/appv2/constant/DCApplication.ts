import { FlowApplicationDraft } from 'src/types';

export const LC_STATUS = {
  // dummy
  issuance_inDraft: 'issuance_inDraft',

  // negotiation phase
  issuance_submittedToBeneficiary: 'issuance_submittedToBeneficiary',
  issuance_submittedToIssuingBank: 'issuance_submittedToIssuingBank',

  issuance_updatedByBeneficiary: 'issuance_updatedByBeneficiary',
  issuance_rejectedByBeneficiary: 'issuance_rejectedByBeneficiary',
  issuance_endorsedByBeneficiary: 'issuance_endorsedByBeneficiary',

  issuance_rejectedByIssuingBank: 'issuance_rejectedByIssuingBank',

  // advising phase
  issuance_submittedToConfirmingBank: 'issuance_submittedToConfirmingBank',
  issuance_submittedToAvailableWithBank:
    'issuance_submittedToAvailableWithBank',
  issuance_submittedToAdvisingBank: 'issuance_submittedToAdvisingBank',

  issuance_confirmationRequested: 'issuance_confirmationRequested',

  // end statuses
  issuance_rejectedByConfirmingBank: 'issuance_issued_rejectedByConfirmingBank',
  issuance_rejectedByAvailableWithBank: 'issuance_rejectedByAvailableWithBank',
  issuance_rejectedByAdvisingBank: 'issuance_rejectedByAdvisingBank',
  issuance_advisedByAdvisingBank: 'issuance_advisedByAdvisingBank',

  issuance_pendingCancellation: 'issuance_pendingCancellation',
  issuance_cancelled: 'issuance_cancelled'
};

export const DC_ISSUANCE_RESPONSE = {
  // enum provided by backend
  ENDORSE: 'ENDORSE',
  EDIT: 'EDIT',
  REJECT: 'REJECT',

  // frontend side only
  APPLIED_TO_BENEFICIARY: 'APPLIED_TO_BENEFICIARY',
  APPLIED_TO_ISSUING_BANK: 'APPLIED_TO_ISSUING_BANK',
  SUBMITTED: 'SUBMITTED',
  ISSUE_ACCEPTED: 'ISSUE_ACCEPTED',
  ISSUE_REJECTED: 'ISSUE_REJECTED',
  ADVISE_ACCEPTED: 'ADVISED_ACCEPTED',
  ADVISE_REJECTED: 'ADVISE_REJECTED',
  CONFIRM_ACCEPTED: 'CONFIRM_ACCEPTED',
  CONFIRM_REJECTED: 'CONFIRM_REJECTED',
  CANCELLED: 'CANCELLED',
  DISCARDED: 'DISCARDED',
  CONFIRMATION_REQUESTED: 'CONFIRMATION_REQUESTED',
  CONFIRMATION_REQUEST_ACCEPTED: 'CONFIRMATION_REQUEST_ACCEPTED',
  CONFIRMATION_REQUEST_REJECTED: 'CONFIRMATION_REQUEST_REJECTED'
};

// status for table row display only
export const LC_DESCRIPTIVE_STATUS = {
  DRAFT_IN_PROGRESS: 'DRAFT_IN_PROGRESS',
  DRAFT_TEXT: 'DRAFT_TEXT',
  DRAFT_TEXT_REJECTED: 'DRAFT_TEXT_REJECTED',
  DRAFT_TEXT_ENDORSED: 'DRAFT_TEXT_ENDORSED',
  DRAFT_TEXT_EDITED: 'DRAFT_TEXT_EDITED',
  APPLICATION_SUBMITTED: 'APPLICATION_SUBMITTED',
  APPLICATION_RETURNED: 'APPLICATION_RETURNED',
  DISCARDED: 'DISCARDED',
  ISSUED: 'ISSUED',
  ISSUED_OFF_CONTOUR: 'ISSUED_OFF_CONTOUR',
  ISSUED_AND_ADVISED: 'ISSUED_AND_ADVISED',
  ISSUED_AND_REJECTED: 'ISSUED_AND_REJECTED',
  TERMINATED: 'TERMINATED',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED',
  PENDING_CANCEL: 'PENDING_CANCEL',
  UNAVAILABLE: 'UNAVAILABLE',
  UNKNOWN: 'UNKNOWN'
};

export const DC_APPLICATION_AUDIT_LOG_STATUS = {
  DRAFT_TEXT: 'DRAFT_TEXT',
  APPLICATION: 'APPLICATION',
  ISSUED: 'ISSUED',
  ISSUED_AND_ADVISED: 'ISSUED_AND_ADVISED',
  ISSUED_AND_REJECTED: 'ISSUED_AND_REJECTED',
  CANCELLED: 'CANCELLED',
  DISCARDED: 'DISCARDED'
};

export const DC_APPLICATION_DRAFT_FLOW = FlowApplicationDraft;

export const DC_APPLICATION_DRAFT_FLOW_LIST = Object.values(
  DC_APPLICATION_DRAFT_FLOW
);
