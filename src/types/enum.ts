import { Values } from './helpers';

/*
  Enum values.
  To be use in application as value.
*/
export const StateType = {
  LOCApplicationState: 'LOCApplicationState',
  LOCState: 'LOCState',
  LOCAmendmentState: 'LOCAmendmentState',
  DemandPresentationState: 'DemandPresentationState',
  TotalAmountDrawnState: 'TotalAmountDrawnState',
  GeneralMessageState: 'GeneralMessageState',
  DocumentsState: 'DocumentsState',
  InvoiceState: 'InvoiceState',
  BillOfLadingState: 'BillOfLadingState'
} as const;

export const MembershipRole = {
  BANK: 'BANK',
  CORP: 'CORP'
} as const;

export const FileScanResult = {
  NESTED_ATTACHMENT: 'NESTED_ATTACHMENT',
  JAVASCRIPT_EMBEDDED: 'JAVASCRIPT_EMBEDDED',
  ENCRYPTED: 'ENCRYPTED',
  SAFE: 'SAFE',
  UNKNOWN: 'UNKNOWN'
} as const;

export const AmendmentRole = {
  APPLICANT: 'APPLICANT',
  BENEFICIARY: 'BENEFICIARY',
  ISSUER: 'ISSUER',
  PREV_CONFIRMING_BANK: 'PREV_CONFIRMING_BANK',
  CONFIRMING_BANK: 'CONFIRMING_BANK',
  NOMINATED_BANK: 'NOMINATED_BANK',
  ADVISING_BANK: 'ADVISING_BANK'
} as const;

export const UserParty = {
  applicant: 'applicant',
  beneficiary: 'beneficiary',
  issuingBank: 'issuingBank',
  confirmingBank: 'confirmingBank',
  availableWithBank: 'availableWithBank',
  advisingBank: 'advisingBank',
  nominatedBank: 'nominatedBank',
  prevConfirmingBank: 'prevConfirmingBank',
  presentingBank: 'presentingBank',
  acceptanceDraweeBank: 'acceptanceDraweeBank',
  negotiationDraweeBank: 'negotiationDraweeBank',
  mixedPaymentDraweeBank: 'mixedPaymentDraweeBank'
} as const;

export const UserPartiesAllowedToBeExternal = {
  beneficiary: 'beneficiary',
  advisingBank: 'advisingBank',
  availableWithBank: 'availableWithBank',
  confirmingBank: 'confirmingBank',
  acceptanceDraweeBank: 'acceptanceDraweeBank',
  negotiationDraweeBank: 'negotiationDraweeBank',
  mixedPaymentDraweeBank: 'mixedPaymentDraweeBank'
} as const;

export const UserPartiesAllowedToBeExternalInE2EFlowType = {
  acceptanceDraweeBank: 'acceptanceDraweeBank',
  negotiationDraweeBank: 'negotiationDraweeBank',
  mixedPaymentDraweeBank: 'mixedPaymentDraweeBank'
} as const;

export const DescriptiveStatus = {
  UNKNOWN: 'UNKNOWN',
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
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED',
  UNAVAILABLE: 'UNAVAILABLE',
  TERMINATED: 'TERMINATED'
} as const;

export const AmendmentAcceptance = {
  Accepted: 'ACCEPTED',
  Rejected: 'REJECTED',
  Active: 'ACTIVE',
  Discarded: 'DISCARDED'
} as const;

export const LocStateStatus = {
  ISSUED: 'ISSUED',
  IN_REQUEST_CONFIRMATION: 'IN_REQUEST_CONFIRMATION',
  DEMAND_PRESENTATION: 'DEMAND_PRESENTATION',
  CLOSED: 'CLOSED',
  CANCELLED: 'CANCELLED'
} as const;

export const MailingType = {
  DIGITAL_COPY_FOR_PRESENTATION: 'DIGITAL_COPY_FOR_PRESENTATION',
  TRANSFERRED_OUTSIDE_OF_CONTOUR: 'TRANSFERRED_OUTSIDE_OF_CONTOUR',
  DOCUMENT_NOT_AVAILABLE: 'DOCUMENT_NOT_AVAILABLE'
} as const;

export const TransferMode = {
  TRANSFER_MODE_BOLERO: 'TRANSFER_MODE_BOLERO',
  TRANSFER_MODE_CARGOX: 'TRANSFER_MODE_CARGOX',
  TRANSFER_MODE_CONTOUR: 'TRANSFER_MODE_CONTOUR',
  TRANSFER_MODE_COURIER: 'TRANSFER_MODE_COURIER',
  TRANSFER_MODE_ESSDOCS: 'TRANSFER_MODE_ESSDOCS',
  TRANSFER_MODE_OTHER: 'TRANSFER_MODE_OTHER',
  TRANSFER_MODE_REGISTERED_MAIL: 'TRANSFER_MODE_REGISTERED_MAIL',
  TRANSFER_MODE_TRADELENS: 'TRANSFER_MODE_TRADE_LENS',
  TRANSFER_MODE_TRADEGO: 'TRANSFER_MODE_TRADE_GO',
  TRANSFER_MODE_WAVE_BL: 'TRANSFER_MODE_WAVE_BL'
} as const;

export const DocumentSource = {
  CONTOUR: 'CONTOUR',
  ESSDOCS: 'ESSDOCS'
} as const;

export const DocumentType = {
  INVOICE: 'INVOICE',
  TRANSPORT_DOCUMENT_BOLERO: 'TRANSPORT_DOCUMENT_BOLERO',
  TRANSPORT_DOCUMENT_CARGOX: 'TRANSPORT_DOCUMENT_CARGOX',
  TRANSPORT_DOCUMENT_TRADELENS: 'TRANSPORT_DOCUMENT_TRADELENS',
  TRANSPORT_DOCUMENT_TRADEGO: 'TRANSPORT_DOCUMENT_TRADEGO',
  TRANSPORT_DOCUMENT_WAVEBL: 'TRANSPORT_DOCUMENT_WAVEBL',
  TRANSPORT_DOCUMENT_ESSDOCS: 'TRANSPORT_DOCUMENT_ESSDOCS',
  TRANSPORT_DOCUMENT_OTHER: 'TRANSPORT_DOCUMENT_OTHER',
  CERTIFICATE_OF_ORIGIN: 'CERTIFICATE_OF_ORIGIN',
  PACKING_LIST: 'PACKING_LIST',
  NOTICE_OF_DISCREPANCY: 'NOTICE_OF_DISCREPANCY',
  OTHER: 'OTHER'
} as const;

export const CoverLetterInstruction = {
  PAYMENT: 'PAYMENT',
  OTHER: 'OTHER',
  NONE: 'NONE'
} as const;

export const AdditionalInstructionType = {
  ADDITIONAL_INSTRUCTIONS: 'ADDITIONAL_INSTRUCTIONS',
  CHECKING_OF_DOCUMENTS: 'CHECKING_OF_DOCUMENTS'
} as const;

export const Declaration = {
  COMPLETE: 'COMPLETE',
  BY_MAIL: 'BY_MAIL'
} as const;

export const FlowPresentation = {
  BENEFICIARY_SUBMIT: '/api/v1/dp/submit',
  BENEFICIARY_RESUBMIT: '/api/v1/dp/resubmit',
  BANK_FORWARD: '/api/v1/dp/bank/forward',
  BANK_RETURN: '/api/v1/dp/bank/return',
  ISSUING_BANK_ACCEPT_PRESENTATION: '/api/v1/dp/issuer/acceptPresentation',
  ISSUING_BANK_SET_PAYMENT_DUE_DATE: '/api/v1/dp/issuer/setPaymentDueDate',
  ISSUING_BANK_RELEASE_DOCUMENTS: '/api/v1/dp/issuer/releaseDocuments',
  ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC:
    '/api/v1/dp/issuer/setPaymentDueDateAndReleaseDoc'
} as const;

export const FlowAmendment = {
  PROPOSE_AMENDMENT_TO_BENEFICIARY:
    'LOCAmendmentFlow/ProposeAmendment/Applicant/toBeneficiary',
  PROPOSE_AMENDMENT_TO_ISSUING_BANK:
    'LOCAmendmentFlow/ProposeAmendment/Applicant/toIssuingBank',
  PROPOSE_AMENDMENT_TO_APPLICANT:
    'LOCAmendmentFlow/ProposeAmendment/Beneficiary',
  APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY:
    'LOCAmendmentFlow/UpdateAmendment/toBeneficiary',
  APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK:
    'LOCAmendmentFlow/UpdateAmendment/toIssuingBank',
  APPLICANT_SUBMIT_AMENDMENT: 'LOCAmendmentFlow/ApplicantSubmitAmendment',
  APPLICANT_REJECT_AMENDMENT: 'LOCAmendmentFlow/ApplicantRejectAmendment',
  BENEFICIARY_NEGOTIATION: 'LOCAmendmentFlow/BeneficiaryNegotiation',
  BENEFICIARY_NEGOTIATION_EDIT: 'LOCAmendmentFlow/BeneficiaryNegotiationEdit',
  BENEFICIARY_ACCEPT_LOC_AMENDMENT:
    'LOCAmendmentFlow/BeneficiaryAcceptLOCAmendment',
  BENEFICIARY_REJECT_LOC_AMENDMENT:
    'LOCAmendmentFlow/BeneficiaryRejectLOCAmendment',
  ISSUER_ENDORSEMENT_RETURN: 'LOCAmendmentFlow/IssuerEndorsementReturn',
  BANK_ADVISE: 'LOCAmendmentFlow/BankAdvise',
  BANK_REJECT: 'LOCAmendmentFlow/BankReject',

  // FE synthetic flow.
  CREATE_AMENDMENT: 'LOCAmendmentFlow/ProposeAmendment',
  APPLICANT_NEGOTIATION_BY_APPLICANT:
    'LOCAmendmentFlow/ApplicantNegotiation:applicant',
  APPLICANT_NEGOTIATION_BY_BENEFICIARY:
    'LOCAmendmentFlow/ApplicantNegotiation:beneficiary',
  APPLICANT_RESPOND_BY_APPLICANT: 'LOCAmendmentFlow/ApplicantRespond:applicant',
  APPLICANT_RESPOND_BY_BENEFICIARY:
    'LOCAmendmentFlow/ApplicantRespond:beneficiary',
  APPLICANT_REJECT_AMENDMENT_REJECT:
    'LOCAmendmentFlow/ApplicantRejectAmendment:reject',
  APPLICANT_REJECT_AMENDMENT_DISCARD:
    'LOCAmendmentFlow/ApplicantRejectAmendment:discard',
  BENEFICIARY_NEGOTIATION_BY_APPLICANT:
    'LOCAmendmentFlow/BeneficiaryNegotiation:application',
  BENEFICIARY_NEGOTIATION_BY_BENEFICIARY:
    'LOCAmendmentFlow/BeneficiaryNegotiation:beneficiary',
  BENEFICIARY_NEGOTIATION_ACCEPT:
    'LOCAmendmentFlow/BeneficiaryNegotiation:accept',
  BENEFICIARY_NEGOTIATION_REJECT:
    'LOCAmendmentFlow/BeneficiaryNegotiation:reject',
  BENEFICIARY_NEGOTIATION_DISCARD:
    'LOCAmendmentFlow/BeneficiaryNegotiation:discard',
  BENEFICIARY_CONCLUSION: 'LOCAmendmentFlow/BeneficiaryConclusion',
  ISSUER_RESPOND: 'LOCAmendmentFlow/IssuerRespond',
  CONFIRMING_BANK_RESPOND_AM: 'LOCAmendmentFlow/ConfirmingBankRespond',
  NEW_CONFIRMING_BANK_RESPOND_AM: 'LOCAmendmentFlow/NewConfirmingBankRespond',
  PREV_CONFIRMING_BANK_RESPOND_AM: 'LOCAmendmentFlow/PrevConfirmingBankRespond',
  AVAILABLE_WITH_BANK_RESPOND_AM: 'LOCAmendmentFlow/AvailableWithBankRespond',
  NEW_AVAILABLE_WITH_BANK_RESPOND_AM:
    'LOCAmendmentFlow/NewAvailableWithBankRespond',
  ADVISING_BANK_RESPOND_AM: 'LOCAmendmentFlow/AdvisingBankRespond',
  NEW_ADVISING_BANK_RESPOND_AM: 'LOCAmendmentFlow/NewAdvisingBankRespond',
  MARK_AMENDMENT_ISSUED: 'LOCAmendmentFlow/IssuerMarkAsIssued',
  BANK_ADVISE_ISSUING_BANK: 'LOCAmendmentFlow/BankAdvise:issuingBank',
  BANK_ADVISE_PREV_CONFIRMING_BANK:
    'LOCAmendmentFlow/BankAdvise:prevConfirmingBank',
  BANK_ADVISE_WITH_CONFIRMATION_CONFIRMING_BANK:
    'LOCAmendmentFlow/BankAdvise:confirmingBankWithConfirmation',
  BANK_ADVISE_WITHOUT_CONFIRMATION_CONFIRMING_BANK:
    'LOCAmendmentFlow/BankAdvise:confirmingBankWithoutConfirmation',
  BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK:
    'LOCAmendmentFlow/BankAdvise:newConfirmingBankWithConfirmation',
  BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK:
    'LOCAmendmentFlow/BankAdvise:newConfirmingBankWithoutConfirmation',
  BANK_ADVISE_AVAILABLE_WITH_BANK:
    'LOCAmendmentFlow/BankAdvise:availableWithBank',
  BANK_ADVISE_NEW_AVAILABLE_WITH_BANK:
    'LOCAmendmentFlow/BankAdvise:newAvailableWithBank',
  BANK_ADVISE_ADVISING_BANK: 'LOCAmendmentFlow/BankAdvise:advisingBank',
  BANK_ADVISE_NEW_ADVISING_BANK: 'LOCAmendmentFlow/BankAdvise:newAdvisingBank',
  BANK_REJECT_PREV_CONFIRMING_BANK:
    'LOCAmendmentFlow/BankReject:prevConfirmingBank',
  BANK_REJECT_CONFIRMING_BANK_AM: 'LOCAmendmentFlow/BankReject:confirmingBank',
  BANK_REJECT_AVAILABLE_WITH_BANK_AM:
    'LOCAmendmentFlow/BankReject:availableWithBank',
  BANK_REJECT_ADVISING_BANK_AM: 'LOCAmendmentFlow/BankReject:advisingBank'
} as const;

export const FlowApplicationDraft = {
  SEND_APPLICATION_TO_BENEFICIARY: 'SubmitApplicationRequest',
  SUBMIT_APPLICATION_TO_ISSUING_BANK: 'LOCApplicationBypassFlow.Apply',
  UPDATE_APPLICATION: 'LOCApplicationUpdateFlow',
  UPDATE_APPLICATION_TO_ISSUING_BANK: 'LOCApplicationBypassFlow.Update',
  DISCARD_APPLICATION: 'LOCApplicationCancelFlow',
  ISSUING_BANK_ISSUE: 'LOCApplicationRespondFlow_IssuerApprove',
  CONFIRMING_BANK_ADVISE_WITH_CONFIRMATION:
    'LOCApplicationRespondFlow_ConfirmationPartyAdvise_WithConfirmation',
  CONFIRMING_BANK_ADVISE_WITHOUT_CONFIRMATION:
    'LOCApplicationRespondFlow_ConfirmationPartyAdvise_WithoutConfirmation',
  AVAILABLE_WITH_BANK_ADVISE:
    'LOCApplicationRespondFlow_AvailableWithBankApprove',
  ADVISING_BANK_ADVISE: 'LOCApplicationRespondFlow_AdvisingBankApprove',
  BANK_REJECT: 'LOCApplicationRespondFlow_Reject',
  LOC_REQUEST_CONFIRMATION: '/api/v1/loc/confirmation/request',
  LOC_APPROVE_CONFIRMATION: '/api/v1/loc/confirmation/approve',
  LOC_REJECT_CONFIRMATION: '/api/v1/loc/confirmation/reject',
  LOC_CANCEL: '/api/v1/loc/cancelLoc',

  // FE synthetic flow.
  CREATE_APPLICATION: 'LOCApplicationCreateFlow',
  APPLICANT_RESPOND_FROM_ISSUING_BANK: 'LOCApplicationBypassFlow.Respond',
  APPLICANT_RESPOND_FROM_BENEFICIARY: 'LOCApplicationUpdateFlow.Respond',
  BENEFICIARY_RESPOND: 'LOCApplicationUpdateFlow.Respond:beneficiary',
  UPDATE_APPLICATION_TO_ISSUING_BANK_EDIT:
    'LOCApplicationBypassFlow.Update:edit',
  UPDATE_APPLICATION_EDIT_BY_APPLICANT_EDIT:
    'LOCApplicationUpdateFlow:editByApplicant:edit',
  UPDATE_APPLICATION_TO_ISSUING_BANK_DRAFT_RETURN:
    'LOCApplicationBypassFlow.Update:return',
  UPDATE_APPLICATION_TO_BENEFICIARY_DRAFT_RETURN:
    'LOCApplicationUpdateFlow:return',
  ISSUE_APPLICATION: 'LOCApplicationIssueFlow',
  ISSUE_APPLICATION_EDIT: 'LOCApplicationIssueFlow:edit',
  ISSUING_BANK_ISSUE_EDIT: 'LOCApplicationRespondFlow_IssuerApprove:edit',
  ISSUING_BANK_MARK_AS_ISSUED: 'LOCApplicationRespondFlow_IssuerMarkAsIssued',
  CONFIRMING_BANK_RESPOND: 'LOCApplicationRespondFlow:confirmingBank',
  AVAILABLE_WITH_BANK_RESPOND: 'LOCApplicationRespondFlow:availableWithBank',
  ADVISING_BANK_RESPOND: 'LOCApplicationRespondFlow:advisingBank',
  BANK_REJECT_ISSUING_BANK_EDIT:
    'LOCApplicationRespondFlow_Reject:issuingBank:edit',
  UPDATE_APPLICATION_EDIT_BY_APPLICANT:
    'LOCApplicationUpdateFlow:editByApplicant',
  UPDATE_APPLICATION_ENDORSE_BY_BENEFICIARY:
    'LOCApplicationUpdateFlow:endorseByBeneficiary',
  UPDATE_APPLICATION_EDIT_BY_BENEFICIARY:
    'LOCApplicationUpdateFlow:editByBeneficiary',
  UPDATE_APPLICATION_REJECT_BY_BENEFICIARY:
    'LOCApplicationUpdateFlow:rejectByBeneficiary',
  BANK_REJECT_ISSUING_BANK: 'LOCApplicationRespondFlow_Reject:issuingBank',
  BANK_REJECT_CONFIRMING_BANK:
    'LOCApplicationRespondFlow_Reject:confirmingBank',
  BANK_REJECT_AVAILABLE_WITH_BANK:
    'LOCApplicationRespondFlow_Reject:availableWithBank',
  BANK_REJECT_ADVISING_BANK: 'LOCApplicationRespondFlow_Reject:advisingBank',
  LOC_AMEND_PRESENT_REQUEST: 'LOCStateAmendPresentRequestFlow',
  LOC_AMEND_PRESENT: 'LOCStateAmendPresentFlow',
  LOC_CONFIRMING_BANK_RESPOND: 'LOCStateRequestFlow:confirmingBank'
} as const;

export const UserKind = {
  PERSON: 'PERSON',
  PORTAL_SERVICE: 'PORTAL_SERVICE'
} as const;

export const UserPropertyKey = {
  DEFAULT_LANGUAGE: 'DEFAULT_LANGUAGE',
  ESSDOCS_USERNAME_EMAIL: 'ESSDOCS_USERNAME_EMAIL',
  TOTP_SECRET: 'TOTP_SECRET',
  ACTION_EMAIL_ENABLED: 'ACTION_EMAIL_ENABLED',
  INFORMATION_EMAIL_ENABLED: 'INFORMATION_EMAIL_ENABLED'
} as const;

export const UserCheckerStatusAction = {
  ADDED: 'ADDED',
  EDITED: 'EDITED',
  REMOVED: 'REMOVED'
} as const;

export const ApprovalProcessAction = {
  ADD: 'ADD',
  DELETED: 'DELETED'
} as const;

export const BusinessAccess = {
  CREATE: 'CREATE',
  READ: 'READ',
  CHECK: 'CHECK',
  APPROVE: 'APPROVE'
} as const;

export const Product = {
  DC_IMPORT: 'DC_IMPORT',
  DC_EXPORT: 'DC_EXPORT',
  BOLERO: 'BOLERO',
  ESSDOCS: 'ESSDOCS',
  GUARANTEE: 'GUARANTEE'
} as const;

export const Report = {
  AUDIT_USERS: 'AUDIT_USERS',
  AUDIT_TRANSACTIONS: 'AUDIT_TRANSACTIONS'
} as const;

export const BeneficiaryLCResponse = {
  ENDORSE: 'ENDORSE',
  EDIT: 'EDIT',
  REJECT: 'REJECT'
} as const;

export const AmendmentResponse = {
  APPLIED: 'APPLIED',
  ENDORSE: 'ENDORSE',
  EDIT: 'EDIT',
  REJECT: 'REJECT'
} as const;

export const MemberAliasKey = {
  LEGAL_NAME: 'LEGAL_NAME',
  SWIFT_BIC: 'SWIFT_BIC',
  SWIFT_BEI: 'SWIFT_BEI',
  LEI: 'LEI'
} as const;

export const BoleroError = {
  NONE: 'NONE',
  TIMEDOUT: 'TIMEDOUT',
  OTHER: 'OTHER'
} as const;

export const DraftStatus = {
  VIEW: 'draftView',
  EDIT: 'draftEdit',
  VERIFY: 'draftVerify',
  APPROVE: 'draftApprove'
};

export const DraftWorkflowStatus = {
  Submitting: 'SUBMITTING',
  Failed: 'FAILED',
  Drafted: 'DRAFTED',
  ReadyForExecution: 'READY_FOR_EXECUTION',
  InProgress: 'IN_PROGRESS',
  Completed: 'COMPLETED'
} as const;

export const DraftArgumentsRole = {
  ISSUER: 'ISSUER',
  CONFIRMING_BANK: 'CONFIRMING_BANK',
  NOMINATED_BANK: 'NOMINATED_BANK',
  ADVISING_BANK: 'ADVISING_BANK'
} as const;

/**@description Messages types */
export const TypesOfMessages = {
  DOCUMENTARY_CREDIT: 'DOCUMENTARY_CREDIT',
  DEMAND_PRESENTATION: 'DEMAND_PRESENTATION',
  AMENDMENT: 'AMENDMENT'
} as const;

export const MessageTypeState = {
  GENERAL_MESSAGE_STATE: 'GeneralMessageState',
  LC_CANCELLATION_MESSAGE_STATE: 'LCCancellationMessageState',
  ADVICE_OF_DISCHARGE: 'AdviceOfDischargeMessageState',
  ADVICE_REIMBURSMENT_PAYMENT: 'AdviceOfReimbursementMessageState',
  AUTHORISATION_PAYMENT: 'AuthorisationToPayMessageState',
  NOTICE_DISCREPANCY: 'NODMessageState',
  ADVICE_REFUSAL: 'AORMessageState',
  BILL_INSTRUCTIONS: 'BillInstructionsMessageState'
} as const;

// Login
/** @deprecated: no longer in use. */
export const ForgetPasswordResponseKind = {
  SUCCESS: 'SUCCESS',
  RESET_MFA_REQUEST_SENT: 'RESET_MFA_REQUEST_SENT'
} as const;

export const MfaStatus = {
  ENABLED: 'ENABLED',
  PENDING: 'PENDING',
  DISABLED: 'DISABLED',
  REJECTED: 'REJECTED',
  REQUESTED: 'REQUESTED'
} as const;

export const MfaType = {
  MFA: 'MFA'
} as const;

export const UserPrivilege = {
  SUPERADMIN: 'SUPERADMIN',
  IDENTITYADMIN: 'IDENTITY_ADMIN',
  NODEADMIN: 'NODE_ADMIN',
  ADMIN: 'ADMIN',
  USER: 'USER'
} as const;

export const UserSource = {
  BUILTIN: 'BUILT-IN',
  SAML: 'SAML'
} as const;

export const NodeIdentityStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  SUSPENDED: 'SUSPENDED'
} as const;

export const NodeIdentityActivityType = {
  ACTIVATE: 'ACTIVATE',
  CREATE: 'CREATE',
  SUSPEND: 'SUSPEND',
  UPDATE: 'UPDATE'
} as const;

export const UserAccountStatus = {
  ACTIVE: 'ACTIVE',
  PENDING_ONBOARDING: 'PENDING_ONBOARDING',
  INACTIVE: 'INACTIVE',
  DRAFT: 'DRAFT'
} as const;

export const AdminRequestEvent = {
  EDIT_LDAP_GROUP: 'EDIT_LDAP_GROUP',
  EDIT_USER: 'EDIT_USER',
  INVITE_USER: 'INVITE_USER',
  REMOVE_USER: 'REMOVE_USER',
  MFA_RESET: 'MFA_RESET'
} as const;

export const MFARequestStatus = {
  REQUESTED: 'REQUESTED',
  PENDING: 'PENDING',
  REJECTED: 'REJECTED'
} as const;

export const SiteSettingState = {
  DISABLE: 'DISABLE',
  ENABLE: 'ENABLE'
} as const;

export const ContourDocUrl = {
  EN: 'https://docs.contour.network/'
} as const;

export const InputRestrictions = {
  length11: 11,
  length15: 15,
  length16: 16,
  length18: 18,
  length20: 20,
  length29: 29,
  length32: 32,
  length35: 35,
  length65: 65,
  length105: 105,
  length128: 128,
  length140: 140,
  length210: 210,
  length300: 300,
  length390: 390,
  length650: 650,
  length780: 780,
  length1000: 1000,
  length2600: 2600,
  length5000: 5000,
  length10000: 10000,
  length26000: 26000,
  length52000: 52000,
  line3: 3,
  line4: 4,
  line6: 6,
  line10: 10,
  line12: 12,
  line40: 40,
  line400: 400,
  line800: 800
} as const;

export const ChargesCode = {
  ACCPTCOM: 'ACCPTCOM',
  ADVCOM: 'ADVCOM',
  AMNDCOM: 'AMNDCOM',
  CONFCOM: 'CONFCOM',
  CORCOM: 'CORCOM',
  DEFCOM: 'DEFCOM',
  DSCRPCOM: 'DSCRPCOM',
  HANDLCOM: 'HANDLCOM',
  INTEREST: 'INTEREST',
  MISC: 'MISC',
  NEGCOM: 'NEGCOM',
  NOTFCOM: 'NOTFCOM',
  PAYCOM: 'PAYCOM',
  POST: 'POST',
  PREADCOM: 'PREADCOM',
  SEE72Z: 'SEE72Z',
  SEE77: 'SEE77',
  STAMP: 'STAMP',
  TELECHAR: 'TELECHAR',
  AGENT: 'AGENT',
  COMM: 'COMM',
  DISC: 'DISC',
  INSUR: 'INSUR',
  WAREHOUS: 'WAREHOUS'
} as const;

export const AuthorisationIdentification = {
  ACCEPT: 'ACCEPT',
  DEBIT: 'DEBIT',
  NEGOTIATE: 'NEGOTIATE',
  REIMBURSE: 'REIMBURSE',
  REMITTED: 'REMITTED',
  SEE79Z: 'SEE79Z'
} as const;

export const RemittanceCode = {
  RCB: 'RCB'
} as const;

export const RemittanceBankOption = {
  REIMBURSING_BANK: 'REIMBURSING_BANK',
  ACCOUNT_WITH_BANK: 'ACCOUNT_WITH_BANK'
} as const;

export const RemittanceAdditionalInformationOption = {
  SENDER_TO_RECEIVER_INFORMATION: 'SENDER_TO_RECEIVER_INFORMATION',
  NARRATIVE: 'NARRATIVE'
} as const;

export const RemittanceCodeOption = {
  RCB: 'SENDER_TO_RECEIVER_INFORMATION',
  NARRATIVE: 'NARRATIVE'
} as const;

export const AuthMode = {
  OPENLDAP: 'OPENLDAP',
  BUILTIN: 'BUILTIN',
  ACTIVE_DIRECTORY: 'ACTIVE_DIRECTORY',
  TESTING: 'TESTING'
} as const;

export const ApplicableRules = {
  UCP_LATEST_VERSION: 'UCP_LATEST_VERSION',
  EUCP_LATEST_VERSION: 'EUCP_LATEST_VERSION',
  OTHER: 'OTHER'
} as const;

export const Availability = {
  SIGHT: 'SIGHT',
  DEFERRED_PAYMENT: 'DEFERRED_PAYMENT',
  ACCEPTANCE: 'ACCEPTANCE',
  NEGOTIABLE_CREDIT: 'NEGOTIABLE_CREDIT',
  MIXED_PAYMENT: 'MIXED_PAYMENT'
} as const;

export const Confirmation = {
  WITH: 'WITH',
  MAY_ADD: 'MAY_ADD',
  WITHOUT: 'WITHOUT'
} as const;

export const DisposalOfDocuments = {
  HOLD: 'HOLD',
  NOTIFY: 'NOTIFY',
  PREVINST: 'PREVINST',
  RETURN: 'RETURN'
} as const;

export const FormOfDc = {
  IRREVOCABLE: 'IRREVOCABLE',
  IRREVOCABLE_TRANSFERABLE: 'IRREVOCABLE_TRANSFERABLE',
  IRREVOCABLE_STANDBY: 'IRREVOCABLE_STANDBY',
  IRREVOCABLE_TRANSFERABLE_STANDBY: 'IRREVOCABLE_TRANSFERABLE_STANDBY'
} as const;

export const Incoterms = {
  EXW: 'EXW',
  FCA: 'FCA',
  FOB: 'FOB'
} as const;

export const Shipment = {
  ALLOWED: 'ALLOWED',
  NOT_ALLOWED: 'NOT_ALLOWED',
  CONDITIONAL: 'CONDITIONAL'
} as const;

/*
FE Synthetic - DC Form supports to two types of flows : E2E(All parties available) and APPLY(Some parties are not available)
*/

export const DcFlowType = {
  E2E: 'E2E',
  APPLY: 'APPLY'
} as const;

export const ShipmentTime = {
  LATEST_DATE_OF_SHIPMENT: 'LATEST_DATE_OF_SHIPMENT',
  SHIPMENT_PERIOD: 'SHIPMENT_PERIOD'
} as const;

export const PresentationStatus = {
  ApplicantRejectedDiscrepancies: 'APPLICANT_REJECTED_DISCREPANCIES',
  ApplicantToReviewDiscrepancies: 'APPLICANT_TO_REVIEW_DISCREPANCIES',
  ApplicantWaivedDiscrepancies: 'APPLICANT_WAIVED_DISCREPANCIES',
  BankToReview: 'BANK_TO_REVIEW',
  BeneficiaryToResubmit: 'BENEFICIARY_TO_RESUBMIT',
  Cancelled: 'CANCELLED',
  IssuingBankAccepted: 'ISSUING_BANK_ACCEPTED',
  IssuingBankClose: 'ISSUING_BANK_CLOSE',
  IssuingBankReleased: 'ISSUING_BANK_RELEASED',
  IssuingBankSetDueDate: 'ISSUING_BANK_SET_DUEDATE'
} as const;

export const DraftActionStatus = {
  VERIFY: 'DRAFT/VERIFY',
  APPROVE: 'DRAFT/APPROVE',
  REJECT: 'DRAFT/REJECT',
  DELETE: 'DRAFT/DELETE'
} as const;

export const DraftConsumeType = {
  EXECUTE: 'EXECUTE',
  DELETE: 'DELETE',
  REPLACE: 'REPLACE',
  REJECT: 'REJECT',
  FAILED: 'FAILED'
} as const;

export const AsyncWorkflowStatus = {
  PENDING: 'PENDING',
  FAILED: 'FAILED'
} as const;

export const UserScope = {
  LDAP: 'LDAP',
  BuiltIn: 'BUILTIN'
};

/*
  Enum types.
  To be use in application as type definition.
*/
export type StateTypeType = Values<typeof StateType>;
export type MembershipRoleType = Values<typeof MembershipRole>;
export type AmendmentRoleType = Values<typeof AmendmentRole>;
export type DescriptiveStatusType = Values<typeof DescriptiveStatus>;
export type AmendmentAcceptanceType = Values<typeof AmendmentAcceptance>;
export type LocStateStatusType = Values<typeof LocStateStatus>;
export type MailingTypeType = Values<typeof MailingType>;
export type TransferModeType = Values<typeof TransferMode>;
export type UserPartyType = Values<typeof UserParty>;
export type FileScanResultType = Values<typeof FileScanResult>;
export type UserPartiesAllowedToBeExternalType = Values<
  typeof UserPartiesAllowedToBeExternal
>;
export type UserPartiesAllowedToBeExternalInE2EFlowTypeType = Values<
  typeof UserPartiesAllowedToBeExternalInE2EFlowType
>;
export type DocumentSourceType = Values<typeof DocumentSource>;
export type DocumentTypeType = Values<typeof DocumentType>;
export type CoverLetterInstructionType = Values<typeof CoverLetterInstruction>;
export type AdditionalInstructionTypeType = Values<
  typeof AdditionalInstructionType
>;
export type DeclarationType = Values<typeof Declaration>;
export type FlowPresentationType = Values<typeof FlowPresentation>;
export type FlowAmendmentType = Values<typeof FlowAmendment>;
export type UserKindType = Values<typeof UserKind>;
export type UserPropertyKeyType = Values<typeof UserPropertyKey>;
export type UserCheckerStatusActionType = Values<
  typeof UserCheckerStatusAction
>;
export type ApprovalProcessActionType = Values<typeof ApprovalProcessAction>;
export type BusinessAccessType = Values<typeof BusinessAccess>;
export type ProductType = Values<typeof Product>;
export type ReportType = Values<typeof Report>;
export type BeneficiaryLCResponseType = Values<typeof BeneficiaryLCResponse>;
export type AmendmentResponseType = Values<typeof AmendmentResponse>;
export type MemberAliasKeyType = Values<typeof MemberAliasKey>;
export type BoleroErrorType = Values<typeof BoleroError>;
export type FlowApplicationDraftType = Values<typeof FlowApplicationDraft>;
export type DraftStatusType = Values<typeof DraftStatus>;
export type DraftWorkflowStatusType = Values<typeof DraftWorkflowStatus>;
export type DraftArgumentsRoleType = Values<typeof DraftArgumentsRole>;
export type TypesOfMessagesType = Values<typeof TypesOfMessages>;
export type MessageStateType = Values<typeof MessageTypeState>;

/** @deprecated: no longer in use. */
export type ForgetPasswordResponseKindType = Values<
  typeof ForgetPasswordResponseKind
>;
export type MfaStatusType = Values<typeof MfaStatus>;
export type MfaTypeType = Values<typeof MfaType>;
export type UserPrivilegeType = Values<typeof UserPrivilege>;
export type UserSourceType = Values<typeof UserSource>;
export type NodeIdentityStatusType = Values<typeof NodeIdentityStatus>;
export type NodeIdentityActivityTypeType = Values<
  typeof NodeIdentityActivityType
>;
export type UserAccountStatusType = Values<typeof UserAccountStatus>;
export type AdminRequestEventType = Values<typeof AdminRequestEvent>;
export type MFARequestStatusType = Values<typeof MFARequestStatus>;
export type SiteSettingStateType = Values<typeof SiteSettingState>;
export type ContourDocUrlType = Values<typeof ContourDocUrl>;
export type ChargesCodeType = Values<typeof ChargesCode>;
export type RemittanceCodeType = Values<typeof RemittanceCode>;
export type RemittanceBankOptionType = Values<typeof RemittanceBankOption>;
export type RemittanceAdditionalInformationOptionType = Values<
  typeof RemittanceAdditionalInformationOption
>;
export type AuthModeType = Values<typeof AuthMode>;
export type ApplicableRulesType = Values<typeof ApplicableRules>;
export type AvailabilityType = Values<typeof Availability>;
export type ConfirmationType = Values<typeof Confirmation>;
export type DisposalOfDocumentsType = Values<typeof DisposalOfDocuments>;
export type FormOfDcType = Values<typeof FormOfDc>;
export type IncotermsType = Values<typeof Incoterms>;
export type ShipmentType = Values<typeof Shipment>;
export type DcFlowTypeType = Values<typeof DcFlowType>;
export type ShipmentTimeType = Values<typeof ShipmentTime>;
export type PresentationStatusType = Values<typeof PresentationStatus>;
export type DraftActionStatusType = Values<typeof DraftActionStatus>;
export type DraftConsumeTypeType = Values<typeof DraftConsumeType>;
export type AsyncWorkflowStatusType = Values<typeof AsyncWorkflowStatus>;
export type UserScopeType = Values<typeof UserScope>;
