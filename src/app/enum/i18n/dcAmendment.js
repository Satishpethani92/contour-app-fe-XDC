import {
  DC_AMENDMENT_ACCEPTANCE,
  DC_AMENDMENT_ACTION_TYPE,
  FILTER_AMENDMENTS_OPTION
} from '../../constant/DCAmendment';
import { DRAFT_ACTION } from '../../constant/Draft';

export const dcAmendmentTranslation = {
  overview: {
    version: 'Version',
    actionTaken: 'Your action',
    actionTakenByOtherParties: "Other parties' action",
    beneficiaryAction: 'Beneficiary action',
    status: 'Status',
    view: 'View',
    requestedBy: 'Requested by {requester}',
    acceptanceStatus: {
      [DC_AMENDMENT_ACCEPTANCE.ACCEPTED]: 'Accepted',
      [DC_AMENDMENT_ACCEPTANCE.REJECTED]: 'Rejected',
      [DC_AMENDMENT_ACCEPTANCE.ACTIVE]: '-',
      [DC_AMENDMENT_ACCEPTANCE.DISCARDED]: 'Discarded'
    },
    viewButton: {
      [FILTER_AMENDMENTS_OPTION.ISSUED]: 'View Issued Amendments',
      [FILTER_AMENDMENTS_OPTION.ALL_ADVISED]: 'View Advised Amendments',
      [FILTER_AMENDMENTS_OPTION.ADVISED_WITH_CONFIRMATION]:
        'View Advised Amendments',
      [FILTER_AMENDMENTS_OPTION.ADVISED_WITHOUT_CONFIRMATION]:
        'View Advised Amendments',
      [FILTER_AMENDMENTS_OPTION.ACCEPTED]: 'View Accepted Amendments'
    },
    reviewHeader: {
      [FILTER_AMENDMENTS_OPTION.ISSUED]: 'Review Issued Amendments',
      [FILTER_AMENDMENTS_OPTION.ALL_ADVISED]: 'Review Advised Amendments',
      [FILTER_AMENDMENTS_OPTION.ADVISED_WITH_CONFIRMATION]:
        'Review Advised Amendments',
      [FILTER_AMENDMENTS_OPTION.ADVISED_WITHOUT_CONFIRMATION]:
        'Review Advised Amendments',
      [FILTER_AMENDMENTS_OPTION.ACCEPTED]: 'Review Accepted Amendments'
    },
    filterSelect: {
      [FILTER_AMENDMENTS_OPTION.ALL_ADVISED]: 'View all advised amendments',
      [FILTER_AMENDMENTS_OPTION.ADVISED_WITH_CONFIRMATION]:
        'View all advised amendments with confirmation',
      [FILTER_AMENDMENTS_OPTION.ADVISED_WITHOUT_CONFIRMATION]:
        'View all advised amendments without confirmation'
    }
  },
  detail: {},
  common: {
    overview: 'Overview',
    amendment: 'Amendment',
    draftText: 'Draft Text',
    draft: 'Draft',
    amendmentWithIndex: 'Amendment {index}',
    draftTextWithIndex: 'Draft Text {index}',
    dcForm: 'DC Form',
    review: 'Review',
    preview: 'Preview'
  },

  action: {
    button: {
      confirm: 'Confirm',
      back: 'Back'
    },
    [DRAFT_ACTION.VERIFY]: 'Verify',
    [DRAFT_ACTION.APPROVE]: 'Approve',
    [DRAFT_ACTION.REJECT]: 'Reject',
    [DRAFT_ACTION.UPDATE]: 'Update',
    [DRAFT_ACTION.DELETE]: 'Delete draft',

    [DC_AMENDMENT_ACTION_TYPE.RESET_FORM]: 'Reset',
    [DC_AMENDMENT_ACTION_TYPE.TRY_DRAFT_EDIT]: 'Update draft',
    [DC_AMENDMENT_ACTION_TYPE.BACK_TO_DRAFT_EDIT]: 'Cancel',
    [DC_AMENDMENT_ACTION_TYPE.MOVE_TO_EDIT_APPLICANT]: 'Edit',
    [DC_AMENDMENT_ACTION_TYPE.BACK_TO_NEGOTIATION_APPLICANT]: 'Cancel',
    [DC_AMENDMENT_ACTION_TYPE.MOVE_TO_EDIT_BENEFICIARY]: 'Edit',
    [DC_AMENDMENT_ACTION_TYPE.BACK_TO_NEGOTIATION_BENEFICIARY]: 'Cancel',

    [DC_AMENDMENT_ACTION_TYPE.REJECT_NEGOTIATION_BY_APPLICANT]: 'Reject',
    [DC_AMENDMENT_ACTION_TYPE.DISCARD_AMENDMENT_BY_APPLICANT]: 'Discard',

    [DC_AMENDMENT_ACTION_TYPE.ENDORSE_NEGOTIATION_BY_BENEFICIARY]: 'Endorse',
    [DC_AMENDMENT_ACTION_TYPE.REJECT_NEGOTIATION_BY_BENEFICIARY]: 'Reject',
    [DC_AMENDMENT_ACTION_TYPE.DISCARD_AMENDMENT_BY_BENEFICIARY]: 'Discard',
    [DC_AMENDMENT_ACTION_TYPE.SEND_TO_APPLICANT]: 'Return',
    [DC_AMENDMENT_ACTION_TYPE.SEND_TO_BENEFICIARY]: 'Send to Beneficiary',
    [DC_AMENDMENT_ACTION_TYPE.SUBMIT_TO_ISSUING_BANK]: 'Submit to Issuing bank',
    [DC_AMENDMENT_ACTION_TYPE.ACCEPT_ISSUANCE]: 'Issue',
    [DC_AMENDMENT_ACTION_TYPE.REJECT_ISSUANCE]: 'Return',
    [DC_AMENDMENT_ACTION_TYPE.ADVISE_BY_PREV_CONFIRMING_BANK]: 'Advise',
    [DC_AMENDMENT_ACTION_TYPE.REJECT_BY_PREV_CONFIRMING_BANK]: 'Reject',
    [DC_AMENDMENT_ACTION_TYPE.ADVISE_WITH_CONFIRMATION_BY_NEW_CONFIRMING_BANK]:
      'Preview',
    [DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_WITH_CONFIRMATION_BY_CONFIRMING_BANK]:
      'Advise with confirmation',
    [DC_AMENDMENT_ACTION_TYPE.ADVISE_WITHOUT_CONFIRMATION_BY_NEW_CONFIRMING_BANK]:
      'Preview',
    [DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_WITHOUT_CONFIRMATION_BY_CONFIRMING_BANK]:
      'Advise without confirmation',
    [DC_AMENDMENT_ACTION_TYPE.BACK_TO_CONFIRMING_BANK_ENDORSEMENT]: 'Cancel',
    [DC_AMENDMENT_ACTION_TYPE.REJECT_BY_CONFIRMING_BANK]: 'Reject',
    [DC_AMENDMENT_ACTION_TYPE.ADVISE_BY_NEW_AVAILABLE_WITH_BANK]: 'Preview',
    [DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_BY_AVAILABLE_WITH_BANK]: 'Advise',
    [DC_AMENDMENT_ACTION_TYPE.BACK_TO_AVAILABLE_WITH_BANK_ENDORSEMENT]:
      'Cancel',
    [DC_AMENDMENT_ACTION_TYPE.REJECT_BY_AVAILABLE_WITH_BANK]: 'Reject',
    [DC_AMENDMENT_ACTION_TYPE.ADVISE_BY_NEW_ADVISING_BANK]: 'Preview',
    [DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_BY_ADVISING_BANK]: 'Advise',
    [DC_AMENDMENT_ACTION_TYPE.BACK_TO_ADVISING_BANK_ENDORSEMENT]: 'Cancel',
    [DC_AMENDMENT_ACTION_TYPE.REJECT_BY_ADVISING_BANK]: 'Reject',
    [DC_AMENDMENT_ACTION_TYPE.ACCEPT_CONFIRMATION]: 'Accept',
    [DC_AMENDMENT_ACTION_TYPE.REJECT_CONFIRMATION]: 'Reject'
  }
};
