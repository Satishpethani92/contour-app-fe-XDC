import {
  BOLERO_ACTION,
  BOLERO_FORM_STATUS,
  BOLERO_TRANSFER_TYPE
} from '../constant/Bolero';
import { ERROR } from '../constant/common';
import { DC_AMENDMENT_RESPONSE } from '../constant/DCAmendment';
import { DC_ISSUANCE_RESPONSE } from '../../appv2/constant/DCApplication';
import { DOCUMENT_TYPE } from '../constant/DocumentType';
import { DRAFT_ACTION } from '../constant/Draft';
import { ESS_DOCS_STATUS } from '../constant/EssDocs';
import { PRODUCT } from '../../appv2/constant/Product';

import { dcAmendmentTranslation } from './i18n/dcAmendment';
import { guaranteeTranslation } from './i18n/guarantee';

export const DOCUMENT_MAILING_OPTIONS = {
  DIGITAL_COPY_FOR_PRESENTATION:
    'Electronic record available for this presentation only',
  PAPER_COPY_MAILED_OR_CONTOUR:
    'Paper documents will be mailed or submitted off Contour only',
  TRANSFERRED_OUTSIDE_OF_CONTOUR:
    'Documents will be transferred outside of Contour',
  DOCUMENT_NOT_AVAILABLE: 'This document is not available for this presentation'
};

export const DOCUMENT_TRANSFER_TYPES_KEYS = {
  DIGITAL_COPY_FOR_PRESENTATION: 'DIGITAL_COPY_FOR_PRESENTATION',
  PAPER_COPY_MAILED_OR_CONTOUR: 'PAPER_COPY_MAILED_OR_CONTOUR',
  TRANSFERRED_OUTSIDE_OF_CONTOUR: 'TRANSFERRED_OUTSIDE_OF_CONTOUR',
  DOCUMENT_NOT_AVAILABLE: 'DOCUMENT_NOT_AVAILABLE'
};
export const TRANSFERRED_OUTSIDE_OF_CONTOUR_KEYS = {
  TRANSFER_MODE: 'transferMode',
  TRANSFER_REFERENCE: 'transferReference'
};

export const MAILING_TYPES = {
  DOCUMENT: 'documentMailingType',
  DEFAULT: 'mailingType'
};

export const default_i18n = {
  CONTOUR: 'Contour',
  SUBMIT: 'Submit',
  CANCEL: 'Cancel',
  FORWARD: 'Forward',
  EDIT_COMMENT: 'Edit comment',
  REMOVE_COMMENT: 'Remove comment',
  ADD_COMMENT: 'Add comment',
  ATTACHMENTS: 'Attachments',
  PREVIEW: 'Preview',
  RESET: 'Reset',
  SAVE_CHANGES: 'Save changes',
  NO_SUBJECT: 'No subject',
  EDITING: 'Editing',
  PARTICIPANTS: 'Participants',
  SUBJECT: 'Subject',
  LAST_UPDATES: 'Last updates',
  USERNAME: 'Username',
  PASSWORD: 'Password',
  CONFIRM_PASSWORD: 'Confirm password',
  CURRENT_PASSWORD: 'Current password',
  NEW_PASSWORD: 'New password',
  CONFIRM_NEW_PASSWORD: 'Confirm new password',
  LOGIN: 'Login',
  LOG_OUT: 'LOG OUT',
  FORGOT_PASSWORD: 'Forgot password',
  RESET_PASSWORD: 'Reset password',
  CHANGE_PASSWORD: 'Change password',
  EMAIL: 'Email',
  NEW_EMAIL: 'New Email',
  RETURN_TO_LOGIN: 'Return to login',
  HOME: 'Home',
  COLOR_THEME: 'Color theme',
  SECURITY_SETTINGS: 'Security Settings',
  UPLOAD_COMPANY_LOGO: 'Upload company logo',
  PRIMARY_COLOR: 'Primary color',
  GENERAL_SETTING: 'General settings',
  ATTACH: 'Attach',
  CHANGE_FROM: 'Changed from',
  CHANGE_TO: 'to',
  OPTIONAL: '(optional)',

  DISCARD_APPLICATION: 'Discard application',
  SESSION_EXPIRING: 'Session Expiring',
  STAY_SIGNED_IN: 'Stay signed in',
  SIGN_OUT: 'Sign out',

  SAVE_DRAFT: 'Save draft',
  DELETE_DRAFT: 'Delete draft',
  UPDATE_DRAFT: 'Update draft',

  SAVE_TEMPLATE: 'Save template',

  NEW_MESSAGE: 'New message',
  PRINT: 'Print',
  MY_PROFILE: 'My profile',
  COMPANY_PROFILE: 'Company profile',
  USER_MANAGEMENT: 'User management',
  LOGOUT: 'Logout',
  SEARCH: 'Search',

  [PRODUCT.DC_IMPORT]: 'Import DC',
  [PRODUCT.DC_EXPORT]: 'Export DC',

  ISSUANCE: 'Issuance',
  AMENDMENT: 'Amendment',

  // Advice of refusal
  SENDERS_TRN: "Sender's TRN",
  PRESENTING_BANK_REFERENCE: "Presenting bank's reference",
  DATE_OF_UTILISATION: 'Date of utilisation', // keep 's'
  DATE_OF_ADVICE_OF_PAYMENT:
    'Date of advice of payment / acceptance / negotiation (YY/MM/DD)',
  AMOUNT_OF_UTILISATION: 'Amount of utilisation',
  CHARGES_CLAIMED: 'Charges claimed (optional)',
  TOTAL_AMOUNT_CLAIMED: 'Total amount claimed',
  TOTAL_AMOUNT_TO_BE_PAID: 'Total amount to be paid',
  CLAIM_DEBIT_DATE: 'Claim debit date',
  CLAIM_DEBIT_DATE_OPTIONAL: 'Claim debit date (optional)',
  ACCOUNT_WITH_BANK: 'Account with bank',
  ACCOUNT_WITH_BANK_OPTIONAL: 'Account with bank (optional)',
  DISCREPANCIES: 'Discrepancies',
  DISPOSAL_OF_DOCUMENTS: 'Disposal of documents',

  // DC OVERVIEW
  // DP OVERVIEW
  DC_SUMMARY: 'DC summary',
  DP_SUMMARY: 'DP summary',
  PRESENTATION_DATE: 'Presentation date (YY/MM/DD)',
  PAYMENT_DUE_DATE: 'Payment due date (YY/MM/DD)',
  DRAWING_AMOUNT: 'Drawing amount',
  AMOUNT_DRAWN: 'Amount drawn',
  SUMMARY: 'Summary',
  AMOUNT_AVAILABLE_FOR_DRAWING: 'Amount available for drawing',
  AMOUNT_IN_EXCESS_DC_VALUE: 'Amount in excess of DC value',
  PERCENT_IN_EXCESS_DC_VALUE: 'Percent in excess of DC value',
  CORPORATES_AND_BANKS: 'Corporates and banks',
  REQUESTED_CONFIRMATION_PARTY: 'Requested confirmation party',
  REQUESTED_CONFIRMATION_PARTY_ADDRESS: 'Requested confirmation party address',
  ISSUING_BANK: 'Issuing bank',
  ADVISING_BANK: 'Advising bank',
  NOMINATED_BANK: 'Nominated bank',
  NOMINATED_BANK_WITH_ADDRESS: 'Nominated bank address',
  NOMINATED_BANK_WITH_DC_REFERENCE: 'Nominated bank DC reference',
  CREDIT_AVAILABLE_WITH: 'Credit available with',
  AUDIT_LOG: 'Audit log',
  INITIAL_PARTY: 'Initial party',
  DC_STATUS: 'DC status',
  AMENDMENT_STATUS: 'Amendment status',
  IN_PROGRESS: 'In progress',
  DP_STATUS: 'DP status',
  ACTION_LOG: 'Action log',
  LOG_DATE: 'Log date (YY/MM/DD, {timezone})',
  COMMENTS: 'Comments',
  INTERNAL_COMMENTS: 'Internal comments',
  PRESENT_TO: 'Present to',
  PRESENT_THROUGH: 'Present through (optional)',
  PRESENTATION_DETAILS: 'Presentation details',
  NOTICE_OF_COMPLETENESS: 'Notice of completeness',
  DOCUMENTS_SOURCE: 'Documents source',
  PRESENTATION_NOT_STARTED_YET: 'Presentation not started yet',
  LOADING: 'Loading',
  COVER_LETTER_BY_BENEFICIARY: 'Cover letter by Beneficiary',
  COVER_LETTER_BY_ISSUER: 'Cover letter by Issuing bank',
  COVER_LETTER_BY_ADVISING_BANK: 'Cover letter by Advising bank',
  COVER_LETTER_BY_CONFIRMING_BANK:
    'Cover letter by Requested confirmation party',
  COVER_LETTER_BY_PRESENTING_BANK: 'Cover letter by Presenting bank',
  COVER_LETTER_BY_NOMINATED_BANK: 'Cover letter by Nominated bank',

  // Instructions to Advisers
  OUR_INSTRUCTIONS: 'Our instructions',
  NEGOTIATION_UNDER_DC: 'Negotiation under DC',
  NEGOTIATIO_AFTER_RECEIPT_OF_ACCEPTANCE_FROM_DC_ISSUING_BANK:
    'Negotiation after receipt of acceptance from DC issuing bank',
  PAYMENT_UPON_RECEIPT_OF_FUNDS:
    'Payment upon receipt of funds (require document checking)',
  ADDITIONAL_INSTRUCTIONS: 'Additional instructions',
  OTHER_INSTRUCTIONS: 'Other instructions',
  PROCEEDS_DISPOSAL_INSTRUCTIONS: 'Proceeds disposal instructions',
  ACCOUNT_NUMBER_TO_DEBIT_FROM_IN_RELATION_TO_CHARGES:
    'Account number to debit from in relation to charges (optional)',
  ACCOUNT_NUMBER_TO_CREDIT_THE_PROCEEDS:
    'Account number to credit the proceeds (optional)',
  EXCHANGE_CONTRACT_TO_CONVERT_PROCEEDS:
    'Exchange contract to convert proceeds (optional)',
  OTHER_PROCEEDS_DISPOSAL_IN_INSTRUCTIONS:
    'Other proceeds disposal in instructions (optional)',

  // Remittance instructions
  DATE: 'Date (YY/MM/DD) (optional)',
  PRINCIPAL_AMOUNT: 'Principal amount',
  ADDITIONAL_AMOUNT: 'Additional amount (optional)',
  CHARGES_TO_BE_DEDUCTED: 'Charges to be deducted (optional)',
  CHARGES_CODE: 'Charges code',
  DETAILS: 'Details',
  DETAILS_OPTIONAL: 'Details (optional)',
  CHARGES_TO_BE_ADDED: 'Charges to be added (optional)',
  TOTAL_AMOUNT: 'Total amount',
  BENEFICIARY_BANK_OPTIONAL: 'Beneficiary bank (optional)',
  REIMBURSING_BANK_DETAILS: 'Reimbursing bank / Account with bank with details',
  REIMBIRSING_BANK: 'Reimbursing bank',

  ADDITIONAL_INFORMATION: 'Additional information',
  ADDITIONAL_INFORMATION_OPTIONAL: 'Additional information (optional)',
  SENDER_TO_RECEIVER_INFORMATION: 'Sender to receiver information',
  SENDER_TO_RECEIVER_INFORMATION_OPTIONAL:
    'Sender to receiver information (optional)',
  NARRATIVE: 'Narrative',
  CODE: 'Code',

  // LC Requests
  REFRESH: 'Refresh',
  CREATE_DC_REQUEST: 'Create DC request',
  MAKER_TO_REVIEW: 'Maker to review',
  CHECKER_TO_REVIEW: 'Checker to review',
  APPROVER_TO_REVIEW: 'Approver to review',
  NO_PRESENTATION_AVAILABLE: 'No presentation available',
  REFERENCE_NUMBER: 'Reference number',
  PRESENTATION_STATUS: 'Presentation status',

  // Bill instructions
  BILL_INSTRUCTIONS: 'Bill Instructions',
  SETTLEMENT_METHOD: 'Settlement method',
  SETTLEMENT_ACCOUNT: 'Settlement amount',
  ACCOUNT_TO_DEBIT_THE_PAYMENT: 'Account to debit the payment',

  // Bolero
  BL_TRANSFERRAL_STATUS: 'BL transferral status',
  INSTRUCTION_FAILED_TO_PROCEED: 'Instruction failed to proceed',
  INSTRUCTION_FAILED_DUE_TO_TIMEOUT: 'Instruction failed due to timeout',
  BOLERO_EBL: 'Bolero EBL',
  RID: 'RID',
  GENERAL_RID: 'General RID',
  BBL_STATE: 'BBL state',
  VERSION: 'Version',
  ORIGINATOR_RID: 'Originator RID',
  SHIPPER_RID: 'Shipper RID',
  HOLDER_RID: 'Holder RID',
  TO_ORDER_PARTY: 'To order party',
  ENTER_NEW_MESSAGE_ENVELOP_ID: 'Enter new message envelop ID',

  // Invoice
  INVOICE: 'Invoice',
  INVOICE_NO: 'Invoice No. (optional)',
  GOOD_DETAILS: 'Good details',
  DESCRIPTION_OF_GOODS: 'Description of goods and / or services',
  QUANTITY: 'Quantity (optional)',
  AMOUNT_OPTIONAL: 'Amount (optional)',
  UPLOAD_INVOICE: 'Upload Invoice',
  NO_FILE_UPLOADED: 'No file uploaded',
  DELETE_CURRENT_INVOICE: 'Delete current invoice',

  // Other transport document
  TRANSPORT_DOCUMENT: 'Transport document',
  OTHER_TRANSPORT_DOCUMENT: 'Other transport document',
  TRANSPORT_DOCUMENT_OTHER: 'Other transport document', // must keep key to be consistent with backend
  TRANSPORT_DOCUMENT_BOLERO: 'Bolero electronic bill of lading',
  TRANSPORT_DOCUMENT_ESSDOCS: 'essDOCS electronic bill of lading',
  BL_NO: 'BL NO.',
  DATE_OF_SHIPMENT: 'Date of shipment (YY/MM/DD)',
  PLEASE_COMPLETE_ALL_REQUIRED_FIELDS: 'Please complete all required fields',
  FIELDS_ARE_NOT_COMPLETED: 'The following field(s) are not completed',
  PORT_OF_LOADING: 'Port of loading / airport of departure',
  PORT_OF_DISCHARGE: 'Port of discharge / airport of destination',
  UPLOAD_BL: 'Upload BL',
  UPLOAD_FILES: 'Upload files',
  UPLOAD_DOCUMENTS: 'Upload documents',

  // other DP documents
  CERTIFICATE_OF_ORIGIN: 'Certificate of origin',
  PACKING_LIST: 'Packing list',
  OTHER_DOC: 'Other doc',

  // Form base & P2P
  CREATE_P2P_MESSAGE: 'Create P2P message',
  PRESENTATION_DOCUMENT_MISSING: 'Presentation document missing',
  P2P_MESSAGE: 'P2P message',

  // User Management
  PREMITTED_BANKS: 'My banks',
  CREATE: 'Create',
  APPROVE: 'Approve',
  REJECT: 'Reject',
  REMOVE: 'Remove',
  UPDATE: 'Update',
  ACTIVATE: 'Activate',
  DEACTIVATE: 'Deactivate',
  ADD_CLIENT: 'Add client',
  RESEND_INVITATION: 'Resend invitation',
  DEACTIVATED_CLIENTS: 'Deactivated clients',
  CLIENTS: 'Clients',
  CLIENT_ID: 'Client ID',
  CLIENT_AUTHORIZATION: 'Client authorization',
  CORPORATE_NAME: 'Corporate name',
  EDIT_CLIENT: 'Edit client',
  STATUS: 'Status',
  USER_STATUS: 'User status',
  USER_DETAIL: 'User details',
  DISPLAY_NAME: 'Display name',
  USER_EMAIL: 'User email',
  STAFF_ID: 'Staff ID',
  REQUEST_SINCE: 'Request since',
  CONTACT: 'Contact (optional)',
  SELECT_USER_ROLE: 'Select user role',
  USER_ROLE_NAME: 'User role name',
  BUSINESS_TRANSACTIONS: 'Business transactions',
  ENTITY: 'Entity',
  USER_ROLES: 'User roles',
  ESS_DOCS_SETTINGS: 'essDOCS settings',
  ESS_DOCS_USERNAME: 'Username / email',
  CREATE_USER: 'Create user',
  USER_TYPE: 'User type',
  USERS: 'Users',
  MAP_TO_LDAP_GROUP: 'Map to LDAP group (optional)',
  ALL_USERS: 'All users',
  SELECTED_USERS: 'Selected users',
  CREATE_USER_ROLE: 'Create user role',
  NO_OF_USERS: 'No. of users',
  USER_ROLE_DETAIL: 'User role details',
  USER_ROLE_STATUS: 'User role status',
  CURRENT_STATUS: 'Current status',
  PRODUCT: 'Product',
  LOCAL: 'Local',
  GLOBAL: 'Global',

  // LC forms
  WARNING: 'Warning',
  FROM: 'from',
  TO: 'To',
  CORPORATE: 'Corporate',
  CORPORATES: 'Corporates',
  BANK: 'Bank',
  BANKS: 'Banks',
  KEY_TERMS: 'Key terms',
  DC_REFERENCE: 'DC reference',
  DC_DETAILS: 'DC details',
  AMEND_DC: 'Amend DC',
  PROPOSE_DC_AMENDMENT: 'Propose DC amendment',
  UPDATE_DC_AMENDMENT: 'Update DC amendment',
  CANCEL_DC_AMENDMENT: 'Cancel DC amendment',
  SUBMIT_DC_AMENDMENT: 'Submit DC amendment',
  ENDORSE_DC_AMENDMENT: 'Endorse DC amendment',
  ACCEPT_DC_AMENDMENT: 'Accept DC amendment',
  REJECT_DC_AMENDMENT: 'Reject DC amendment',
  RETURN_DC_AMENDMENT: 'Return DC amendment',
  ISSUE_DC_AMENDMENT: 'Issue DC amendment',
  DC_AMENDMENT: 'DC amendment',
  RESPOND_DC_AMENDMENT: 'Respond DC amendment',
  UPDATE_DC: 'Update DC',
  APPLICANT: 'Applicant',
  APPLICANT_ADDRESS: 'Applicant address',
  BENEFICIARY: 'Beneficiary',
  BENEFICIARY_ADDRESS: 'Beneficiary address',
  ISSUING_BANK_ADDRESS: 'Issuing bank address',
  ISSUED_DC_REFERENCE: 'Issued DC reference',
  ADVISING_BANK_ADDRESS: 'Advising bank address',
  ADVISED_DC_REFERENCE: 'Advised DC reference',
  CONFIRMATION_INSTRUCTIONS: 'Confirmation instructions',
  CONFIRMING_BANK: 'Requested confirmation party',
  CONFIRMING_BANK_ADDRESS: 'Requested confirmation party address',
  CONFIRMED_DC_REFERENCE: 'Requested confirmation party DC reference',
  AVAILABLE_BY: 'Available by',
  NEGOTIATION_DETAILS: 'Negotiation / Deferred payment details',
  DRAFTS_AT: 'Drafts at',
  DRAWEE_BANK: 'Drawee bank',
  DRAWEE_BANK_ADDRESS: 'Drawee bank address',
  AVAILABLE_WITH_BANK: 'Credit available with',
  AVAILABLE_WITH_BANK_ADDRESS: 'Available with bank address',
  AVAILABLE_WITH_BANK_DC_REFERENCE: 'Available with bank DC reference',
  ANY_BANK: 'Any bank',
  APPLICATION_DATE: 'Application date (YY/MM/DD)',
  FORM_OF_DOCUMENTARY_CREDIT: 'Form of documentary credit',
  APPLICABLE_RULES: 'Applicable rules',
  AMOUNT: 'Amount',
  TOLERANCE: 'Tolerance (optional)',
  ADDITIONAL_AMOUNT_COVERED: 'Additional amount covered (optional)',
  EXPIRY_DATE: 'Expiry date (YY/MM/DD)',
  ISSUED_DATE: 'Issued date (YY/MM/DD)',
  EXPIRY_PLACE: 'Expiry place',
  SHIPMENT_DETAILS: 'Shipment details',
  PARTIAL_SHIPMENTS: 'Partial shipments (optional)',
  TRANSHIPMENT: 'Transhipment (optional)',
  SHIPMENT_DATE: 'Shipment date',
  LATEST_DATE_OF_SHIPMENT: 'Latest date of shipment',
  SHIPMENT_PERIOD: 'Shipment period',
  DESCRIPTION_OF_GOODS_INCLUDE_INTOTERMS:
    'Description of goods and / or services (include incoterms if required)',
  PERIOD_OF_PRESENTATION: 'Period of presentation (optional)',
  PLACE_OF_TAKING_IN_CHARGES_OPTIONAL:
    'Place of taking in charge / dispatch form / place of receipt (optional)',
  PORT_OF_LOADING_OPTIONAL: 'Port of loading / airport of departure (optional)',
  PORT_OF_DISCHARGE_OPTIONAL:
    'Port of discharge / airport of destination (optional)',
  PLACE_OF_FINAL_DESTINATION_OPTIONAL:
    'Place of final destination / for transportation to / place of delivery (optional)',
  DOCUMENTS_REQUIRED: 'Documents required',
  DETAILS_OF_CHARGES: 'Details of charges (optional)',
  APPLICANT_ADDITIONAL_CONDITIONS:
    'Additional conditions (Applicant input, optional)',
  ISSUING_BANK_ADDITIONAL_CONDITIONS:
    'Additional conditions (Issuing bank input, optional)',
  INSTURCTION_TO_PAYING_BANK_OPTIONAL:
    'Instructions to Paying / Accepting / Negotiating Bank (optional)',

  // Buttons
  SKIP: 'Skip',
  SAVE: 'Save',
  VERIFY: 'Verify',
  SKIP_AND_NEXT: 'Skip and next',
  SAVE_AND_NEXT: 'Save and next',
  SAVE_AND_CREATE_NEW_INVOICE: 'Save & Create a new invoice',
  SEND_TO_APPLICANT: 'Submit to applicant',
  SUBMIT_TO_ISSUING_BANK: 'Submit to issuing bank',
  SEND_TO_BENEFICIARY: 'Send to beneficiary',
  RETURN_TO_APPLICANT: 'Return to applicant',
  EDIT_AND_RETURN: 'Edit & return',
  BACK_TO_LOGIN: 'Back to login page',
  SET_PRESENT_TO: 'Set present to',
  SET_PRESENT_THROUGH: 'Set present through',
  ISSUE: 'Issue',
  RETURN: 'Return',
  ACCEPT: 'Accept',
  ADVISE_WITH_CONFIRMATION: 'Advise with confirmation',
  ADVISE_WITHOUT_CONFIRMATION: 'Advise without confirmation',
  ADVISE: 'Advise',
  EDIT: 'Edit',
  DISCARD: 'Discard',
  AMEND: 'Amend',
  REQUEST_CONFIRMATION: 'Request confirmation',
  ENDORSE: 'Endorse',
  PRESENT: 'Present',
  SET_DOCUMENTS_SOURCE: 'Set documents source',
  SUBMIT_PRESENTATION: 'Submit presentation',
  ESS_DOCS_REVERT_ENDORSEMENT: 'Acknowledge & Revert endorsements',
  SEND_AS_DISCREPANT: 'Send as discrepant',
  ACCEPT_AS_CLEAN: 'Accept as clean',
  ACCEPT_AS_DISCREPANT: 'Accept as discrepant',
  REJECT_AS_DISCREPANT: 'Reject as discrepant',
  SWITCH_TO_PAPER: 'Switch to paper',
  SURRENDER: 'Surrender',
  NOTIFY_DISCREPANCIES: 'Notify discrepancies',
  ACCEPT_WAIVER: 'Accept waiver',
  RELEASE_DOCUMENTS: 'Release documents',
  CLOSE: 'Close',
  SET_PAYMENT_DUE_DATE: 'Set payment due date',
  SET_PAYMENT_DUE_DATE_AND_RELEASE_DOCUMENTS:
    'Set payment due date and release documents',
  CLICK_HERE: 'Click here',
  YES_DISCARD: 'Yes, discard',
  CONTINUE: 'Continue',
  PREV_PAGE: 'Prev',
  NEXT_PAGE: 'Next',
  TOGGLE_SECTIONS: 'Toggle sections',
  BACK: 'Back',
  CANCEL_DC: 'Cancel DC',

  // TABS
  OVERVIEW: 'Overview',
  DC_FORM: 'DC form',

  // P2P MESSAGE
  MESSAGE: 'Message',
  MESSAGES: 'Messages',
  PENDING: 'Pending',
  FILES: 'Files',
  NO_OF_REPLIES: 'NO. of replies',
  AMOUNT_REIMBURSED_OR_PAID: 'Amount reimbursed or paid',
  SENDERS_CORRESPONDENT_OPTIONAL: "Sender's correspondent (optional)",
  RECEIVERS_CORRESPONDENT_OPTIONAL: "Receiver's correspondent (optional)",
  NOTICE_OF_DISCREPANCIES: 'Notice of discrepancies',
  NET_AMOUNT: 'Net amount',
  TOTAL_AMOUNT_ADVISED_OPTIONAL: 'Total amount advised (optional)',
  DATE_OF_ADVICE_OF_DISCREPANCY:
    'Date of advice of discrepancy or mailing (YY/MM/DD)',
  FURTHER_IDENTIFICATION: 'Further identification',

  // MESSAGES
  SPECIFY_PAYMENT_DETAILS: 'Please specify the payment details',
  SPECIFY_THE_TENSORS: 'Please specify the tenors of the drafts to be drawn',
  SPECIFY_THE_DRAWEE_BANK_ADDRESS:
    'Please specify the drawee bank address of the drafts to be drawn',
  NEW_STYLE_HAS_BEEN_SAVED: 'New style has been saved',
  NEW_PASSWORD_HAS_BEEN_SAVED: 'New password has been saved',
  INFORMATION_HAS_BEEN_SUCCESSFULLY_UPDATED:
    'Your information has been successfully updated',
  INTERNAL_COMMENTS_VISIBILITY:
    "Internal comments (your comments will only be visible to your company's users)",
  NO_RECORDS: 'No records found',
  LEAVE_COMMENTS_OPTIONAL: '(Optional) Leave a comment',
  REQUEST_IS_SUBMITTED:
    'Your request is submitted, please check your Email box',
  ARE_YOU_SURE_TO_DELETE_INVOICE: 'Are you sure to delete this invoice?',
  PRESENTATION_COMPLETE: 'We hereby certify that this presentation is complete',
  NOTICE_OF_COMPLETION_SENT_WITH_MAILED_DOCUMENTS:
    'The notice of completion will be sent with the mailed documents',
  CONGRATULATIONS: 'Congratulations!',
  SUCCESSFULLY_SETUP_ACCOUNT: 'You have successfully setup your account.',
  AUTO_REDIRECT_TO_HOME:
    'You will be automatically redirected to the homepage.',
  CLICK_IF_NOT_AUTO_REDIRECT:
    'If you are not redirected within 5 seconds, please',
  LINK_IS_EXPIRED: 'The link to activate your account has expired.',
  PLEASE_CONTACT_ADMINISTRATOR: 'Please contact your company administrator.',
  WELCOME: 'Welcome',
  THE_USER_CANNOT_BE_CREATED: 'The user cannot be created',
  THE_USER_ROLE_CANNOT_BE_CREATED: 'The user role cannot be created',
  PLEASE_ENTER_YOUR_USERNAME_AND_PASSWORD:
    'To create your account, please enter your username and password.',
  PERMANETLY_DISCARD_DC:
    'This action will permanently discard the DC application and no further changes can be made.',
  APPLICATION_RECORD_WILL_BE_ARCHIEVED:
    'A record of the application will be archived.',
  PASSWORD_CHANGE_SUCCESSFULLY: 'Your password has been changed successfully.',
  ALL_PARTIES_HAVE_ACCEPTED_DC_CANCELLATION:
    'All parties have accepted the DC cancellation.',
  VISIT_DC_FORM_TO_CANCEL: 'Visit DC form to cancel',
  DC_CANCELLATION_HAS_BEEN_REJECTED: 'DC cancellation has been rejected.',
  SESSION_WILL_EXPIRE:
    'Your session is about to expire, You will be automatically signed out in',
  CONTINUE_SESSION: 'To continue your session, please select',
  UPLOAD_AOD_OPTIONAL: 'Upload advice of discrepancies (optional)',
  ARE_YOU_SURE_TO_QUIT: 'Are you sure you want to quit?',
  ARE_YOU_SURE_TO_DELETE_DC_CANCEL_REQUEST:
    'Are you sure you want to delete the DC cancel request?',
  ARE_YOU_SURE_TO_DELETE_DP_DRAFT: 'Are you sure to delete the DP draft?',
  ARE_YOU_SURE_TO_DELETE_DRAFT: 'Are you sure to delete the draft?',
  ARE_YOU_SURE_TO_RESET:
    'The changes will not save, are you sure you want to reset?',
  ARE_YOU_SURE_TO_ENABLE_USER: 'Are you sure you want to enable this user?',
  ARE_YOU_SURE_TO_DISABLE_USER: 'Are you sure you want to disable this user?',
  ARE_YOU_SURE_TO_CANCEL_REQUEST:
    'Are you sure you want to cancel the request?',
  ARE_YOU_SURE_TO_DELETE_USER_ROLE:
    'Are you sure you want to delete the user role?',
  CONFIRM_CANCELLATION: 'Are you sure you want to cancel the request?',
  CLICK_OK_TO_CONTINUE: 'Please click OK to continue',
  CONTENT_WILL_NOT_BE_SAVED:
    'The content will not be saved, are you sure you want to leave?',
  PLEASE_COMPLETE_COVER_LETTER: 'Please complete the cover letter',
  USER_ROLE_NAME_IS_REQUIRED: 'User role name is required',

  // Mailing options
  DIGITAL_COPY_FOR_PRESENTATION:
    'Electronic record available for this presentation only',
  DIGITAL_COPY_FOR_PRESENTATION_WITH_MAIL_OR_CONTOUR:
    'Electronic record available for this presentation with paper documents mailed or submitted off Contour',
  PAPER_COPY_MAILED_OR_CONTOUR:
    'Paper documents will be mailed or submitted off Contour only',
  DOCUMENT_NOT_AVAILABLE:
    'This document is not available for this presentation',

  // Cover letter options
  PAYMENT_TO_US:
    'Payment to us after receipt of funds from DC Issuing Bank or the Requested confirmation party under DC',
  CHECKING_DOCUMENTS_REQUIRED: 'Checking of documents is required',
  NO_INSTRUCTIONS_PROVIDED:
    'No instructions or previously provided instructions',

  [BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT]: 'Blank endorsed',
  [BOLERO_TRANSFER_TYPE.TO_ORDER]: 'Endorsed to the order of {toOrderParty}',
  [BOLERO_TRANSFER_TYPE.CONSIGNEE]: 'Consigned',

  [BOLERO_FORM_STATUS.BOL_ACTIVE]: 'Active',
  [BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER]: 'Switched to paper',
  [BOLERO_FORM_STATUS.BOL_SURRENDERED]: 'Surrendered',
  [BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST]: 'Switch to paper request',
  [BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST]: 'Surrender request',
  [BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_REQUEST]:
    'Name to order party request',

  BOLERO_HISTORY_NAME_HOLDER_AS: 'Named holder as {holder}',
  SWITCH_TO_PAPER_REQUEST: 'Switch to paper request',
  SURRENDER_REQUEST: 'Surrender request',
  INVALID: 'Invalid Bolero state',

  formHeader: {
    [BOLERO_FORM_STATUS.BOL_ACTIVE]: 'View Bolero Bill of Lading',
    [BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER]: 'View Bolero Bill of Lading',
    [BOLERO_FORM_STATUS.BOL_SURRENDERED]: 'View Bolero Bill of Lading',
    [BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_INPUT]:
      'Request to Switch to Paper',
    [BOLERO_FORM_STATUS.BOL_SURRENDER_INPUT]: 'Request to Surrender',
    [BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_INPUT]:
      'Request to Name To Order Party',
    [BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST]: 'Switch to Paper Request',
    [BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST]: 'Surrender Request',
    [BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_REQUEST]:
      'Name To Order Party Request',
    preview: 'Preview - {action}',
    review: 'Review - {action}',
    essDocs: 'essDOCS'
  },

  button: {
    CANCEL: 'Cancel',
    CONFIRM: 'Confirm',
    [DRAFT_ACTION.VERIFY]: 'Verify',
    [DRAFT_ACTION.APPROVE]: 'Approve',
    [DRAFT_ACTION.REJECT]: 'Reject',
    [DRAFT_ACTION.UPDATE]: 'Update',
    [DRAFT_ACTION.DELETE]: 'Delete',
    [BOLERO_ACTION.MOVE_TO_SWITCH_TO_PAPER_INPUT]: 'Switch to paper',
    [BOLERO_ACTION.MOVE_TO_SURRENDER_INPUT]: 'Surrender',
    [BOLERO_ACTION.MOVE_TO_NAME_HOLDER_TO_ORDER]: 'Name to order party',
    [BOLERO_ACTION.SWITCH_TO_PAPER]: 'Preview',
    [BOLERO_ACTION.SURRENDER]: 'Preview',
    [BOLERO_ACTION.NAME_HOLDER_TO_ORDER]: 'Confirm',
    [BOLERO_ACTION.BACK_TO_ACTIVE_VIEW]: 'Cancel'
  },

  // auth
  auth: {
    login: {
      header: 'Welcome to',
      subHeader: 'Log in to your account'
    },
    forgetPassword: {
      request: {
        header: 'Forgot your password?',
        subHeader: 'Please enter your username to receive a password reset link'
      },
      success: {
        header: 'Reset password link sent successfully',
        subHeader: {
          1: 'A reset password link has been sent to you via email.',
          2: 'You can follow that link and select a new password.',
          3: 'If you do not receive the email, please try again ',
          4: '.'
        },
        tryAgain: 'here'
      }
    },
    recoverUsername: {
      request: {
        header: 'Forgot your username?',
        subHeader: 'Please enter your email address to receive your username'
      },
      success: {
        header: 'Username sent successfully',
        subHeader: {
          1: 'Your username has been sent to you via email.',
          2: 'If you do not receive the email, please try again ',
          3: '.'
        },
        tryAgain: 'here'
      }
    }
  },
  brand: 'Contour',
  dcList: {
    DC_IMPORT: 'Import DC',
    DC_EXPORT: 'Export DC',
    searchPlaceholder: 'Search {type}'
  },

  TransportTypeInput: {
    [DOCUMENT_TYPE.TRANSPORT_DOCUMENT_BOLERO]:
      'Bolero electronic bill of lading',
    [DOCUMENT_TYPE.TRANSPORT_DOCUMENT_ESSDOCS]:
      'essDOCS electronic bill of lading',
    [DOCUMENT_TYPE.TRANSPORT_DOCUMENT_OTHER]: 'Others, please specify'
  },

  essDocsStatus: {
    [ESS_DOCS_STATUS.ALL]: 'All',
    [ESS_DOCS_STATUS.ACTIVE]: 'Active',
    [ESS_DOCS_STATUS.FILED]: 'Filed',
    [ESS_DOCS_STATUS.AMENDMENT_CANCELLED]: 'Amendment cancelled',
    [ESS_DOCS_STATUS.AMENDMENT_ISSUED]: 'Amendment issued',
    [ESS_DOCS_STATUS.AMENDMENT_REJECTED]: 'Amendment rejected',
    [ESS_DOCS_STATUS.AMENDMENT_REQUESTED]: 'Amendment requested',
    [ESS_DOCS_STATUS.CONVERT_SENT]: 'Convert sent',
    [ESS_DOCS_STATUS.CONVERTED]: 'Converted',
    [ESS_DOCS_STATUS.CORRECTING_DOCUMENT]: 'Correcting document',
    [ESS_DOCS_STATUS.DOCUMENTS_REJECTED]: 'Documents rejected',
    [ESS_DOCS_STATUS.DOCUMENTS_RETURNED]: 'Documents returned',
    [ESS_DOCS_STATUS.ENDORSEMENT_DRAFTED]: 'Endorsement drafted',
    [ESS_DOCS_STATUS.ENDORSEMENT_SIGNED]: 'Endorsement signed',
    [ESS_DOCS_STATUS.ENDORSEMENT_SENT]: 'Endorsement sent',
    [ESS_DOCS_STATUS.ENDORSEMENT_RETURNED]: 'Endorsement returned',
    [ESS_DOCS_STATUS.ENDORSEMENT_REQUESTED]: 'Endorsement requested',
    [ESS_DOCS_STATUS.PRODUCED]: 'Produced',
    [ESS_DOCS_STATUS.TITLE_HELD]: 'Title held',
    [ESS_DOCS_STATUS.VOIDED]: 'Voided',
    [ESS_DOCS_STATUS.VOID_REQUESTED]: 'Void requested',
    [ESS_DOCS_STATUS.SEND_ORIGINAL]: 'Original sent',
    [ESS_DOCS_STATUS.SEND_PRESENT_ORIGINAL]: 'Original sent',
    [ESS_DOCS_STATUS.CONTOUR_DRAFTED]: 'Drafted'
  },

  RequiredDocumentsView: {
    [DOCUMENT_TYPE.INVOICE]: 'Invoice',
    [DOCUMENT_TYPE.TRANSPORT_DOCUMENT_BOLERO]:
      'Bolero electronic bill of lading',
    [DOCUMENT_TYPE.TRANSPORT_DOCUMENT_ESSDOCS]:
      'essDOCS electronic bill of lading',
    [DOCUMENT_TYPE.TRANSPORT_DOCUMENT_OTHER]:
      'Others transport document - {subtype}',
    [DOCUMENT_TYPE.CERTIFICATE_OF_ORIGIN]: 'Certificate of origin',
    [DOCUMENT_TYPE.PACKING_LIST]: 'Packing list'
  },

  error: {
    general: {
      no_product_access:
        'You do not have permission to view this page. Please contact your administrator for support.'
    }
  },
  [ERROR.otp_verification_error]:
    'Verification denied. Your action cannot be completed.',
  'user.TOTP.invalid':
    'The code you entered could not be authenticated. Please try again.',

  status: {
    dc: {
      issuance: {
        [DC_ISSUANCE_RESPONSE.ENDORSE]: 'Endorsed',
        [DC_ISSUANCE_RESPONSE.EDIT]: 'Edited',
        [DC_ISSUANCE_RESPONSE.REJECT]: 'Rejected',
        [DC_ISSUANCE_RESPONSE.APPLIED_TO_BENEFICIARY]: 'Submitted',
        [DC_ISSUANCE_RESPONSE.APPLIED_TO_ISSUING_BANK]: 'Submitted',
        [DC_ISSUANCE_RESPONSE.SUBMITTED]: 'Submitted',
        [DC_ISSUANCE_RESPONSE.ISSUE_ACCEPTED]: 'Issued',
        [DC_ISSUANCE_RESPONSE.ISSUE_REJECTED]: 'Returned',
        [DC_ISSUANCE_RESPONSE.ADVISE_ACCEPTED]: 'Advised',
        [DC_ISSUANCE_RESPONSE.ADVISE_REJECTED]: 'Rejected',
        [DC_ISSUANCE_RESPONSE.CONFIRM_ACCEPTED]: 'Advised with confirmation',
        [DC_ISSUANCE_RESPONSE.CONFIRM_REJECTED]: 'Advised without confirmation'
      },
      amendment: {
        responseList: {
          [DC_AMENDMENT_RESPONSE.APPLIED]: 'Requested',
          [DC_AMENDMENT_RESPONSE.APPLIED_TO_BENEFICIARY]: 'Requested',
          [DC_AMENDMENT_RESPONSE.APPLIED_TO_ISSUING_BANK]: 'Submitted',
          [DC_AMENDMENT_RESPONSE.EDIT_TO_ISSUING_BANK]: 'Submitted',
          [DC_AMENDMENT_RESPONSE.REJECT]: 'Rejected',
          [DC_AMENDMENT_RESPONSE.ISSUE_ACCEPTED]: 'Issued',
          [DC_AMENDMENT_RESPONSE.ISSUE_REJECTED]: 'Returned',
          [DC_AMENDMENT_RESPONSE.ADVISE_ACCEPTED]: 'Advised',
          [DC_AMENDMENT_RESPONSE.ADVISE_REJECTED]: 'Rejected',
          [DC_AMENDMENT_RESPONSE.CONFIRM_ACCEPTED]: 'Advised with confirmation',
          [DC_AMENDMENT_RESPONSE.CONFIRM_REJECTED]:
            'Advised without confirmation',
          [DC_AMENDMENT_RESPONSE.CONCLUSION_ACCEPTED]: 'Accepted',
          [DC_AMENDMENT_RESPONSE.CONCLUSION_REJECTED]: 'Rejected',
          [DC_AMENDMENT_RESPONSE.DISCARDED]: 'Discarded'
        },

        [DC_AMENDMENT_RESPONSE.APPLIED]: 'Sent to applicant',
        [DC_AMENDMENT_RESPONSE.APPLIED_TO_BENEFICIARY]: 'Sent to beneficiary',
        [DC_AMENDMENT_RESPONSE.APPLIED_TO_ISSUING_BANK]:
          'Submitted to issuing bank',
        [DC_AMENDMENT_RESPONSE.ENDORSE]: 'Endorsed',
        [DC_AMENDMENT_RESPONSE.EDIT]: 'Edited and returned',
        [DC_AMENDMENT_RESPONSE.EDIT_TO_BENEFICIARY]:
          'Edited and sent to beneficiary',
        [DC_AMENDMENT_RESPONSE.EDIT_TO_ISSUING_BANK]:
          'Edited and submitted to issuing bank',
        [DC_AMENDMENT_RESPONSE.REJECT]: 'Rejected',
        [DC_AMENDMENT_RESPONSE.ISSUE_ACCEPTED]: 'Issued',
        [DC_AMENDMENT_RESPONSE.ISSUE_REJECTED]: 'Returned',
        [DC_AMENDMENT_RESPONSE.ADVISE_ACCEPTED]: 'Advised',
        [DC_AMENDMENT_RESPONSE.ADVISE_REJECTED]: 'Rejected',
        [DC_AMENDMENT_RESPONSE.CONFIRM_ACCEPTED]: 'Advised with confirmation',
        [DC_AMENDMENT_RESPONSE.CONFIRM_REJECTED]:
          'Advised without confirmation',
        [DC_AMENDMENT_RESPONSE.CONCLUSION_ACCEPTED]: 'Accepted',
        [DC_AMENDMENT_RESPONSE.CONCLUSION_REJECTED]: 'Rejected',
        [DC_AMENDMENT_RESPONSE.DISCARDED]: 'Discarded'
      }
    }
  },

  guarantee: guaranteeTranslation,
  dcAmendment: dcAmendmentTranslation
};
