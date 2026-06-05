export const BOLERO_TRANSFER_TYPE = {
  BLANK_ENDORSEMENT: 'BLANK_ENDORSEMENT',
  TO_ORDER: 'TO_ORDER',
  CONSIGNEE: 'CONSIGNEE'
};

// flow name provided by backend
export const BOLERO_DRAFT_FLOW = {
  SWITCH_TO_PAPER: 'api/v1/bol/bolero/switchToPaper',
  SURRENDER: 'api/v1/bol/bolero/surrender',
  NAME_HOLDER_TO_ORDER: 'api/v1/bol/bolero/nameSelfHolderToOrder',
  BOL_SWITCH_TO_PAPER: 'api/v1/bol/switchToPaper',
  BOL_SURRENDER: 'api/v1/bol/surrender',
  BOL_NAME_HOLDER_TO_ORDER: 'api/v1/bol/name'
};

export const BOLERO_DRAFT_FLOW_LIST = Object.values(BOLERO_DRAFT_FLOW);

export const BOLERO_ACTION = {
  MOVE_TO_SWITCH_TO_PAPER_INPUT: 'MOVE_TO_SWITCH_TO_PAPER_INPUT',
  MOVE_TO_SURRENDER_INPUT: 'MOVE_TO_SURRENDER_INPUT',
  MOVE_TO_NAME_HOLDER_TO_ORDER: 'MOVE_TO_NAME_HOLDER_TO_ORDER',
  SWITCH_TO_PAPER: 'SWITCH_TO_PAPER',
  SURRENDER: 'SURRENDER',
  NAME_HOLDER_TO_ORDER: 'NAME_HOLDER_TO_ORDER',
  BACK_TO_ACTIVE_VIEW: 'BACK_TO_ACTIVE_VIEW'
};

export const BOLERO_FORM_STATUS = {
  // from existing form
  view: 'view',
  preview: 'preview',
  edit: 'edit',
  revise: 'revise',

  // exporting banks and issuer advise or return DP
  approve: 'approve', // allow input
  approve_actionView: 'approve_actionView', // no input, but can click action button

  // issuer releases docs
  release: 'release', // allow input
  release_actionView: 'release_actionView', // no input, but can click action button

  // issuer returns DP
  return: 'return', // allow input
  return_actionView: 'return_actionView', // no input, but can click action button

  // issuer sets payment due date and release
  advise: 'advise', // allow input
  advise_actionView: 'advise_actionView', // no input, but can click action button

  // issuer closes DP
  close: 'close',

  // draft flow
  draftView: 'draftView',
  draftEdit: 'draftEdit',
  draftVerify: 'draftVerify',
  draftApprove: 'draftApprove',

  // new
  DP_VIEW: 'DP_VIEW',
  DP_HOLDER_VIEW: 'DP_HOLDER_VIEW',
  DP_SELECT_BOLERO: 'DP_SELECT_BOLERO',
  DP_TRANSFERABLE_BOLERO_INPUT: 'DP_TRANSFERABLE_INPUT',
  DP_TRANSFER_TO_APPLICANT_INPUT: 'DP_TRANSFER_TO_APPLICANT_INPUT',

  BOL_ACTIVE: 'BOL_ACTIVE',
  BOL_SWITCHED_TO_PAPER: 'BOL_SWITCHED_TO_PAPER',
  BOL_SURRENDERED: 'BOL_SURRENDER',
  BOL_NAMED_HOLDER_TO_ORDER: 'BOL_NAMED_HOLDER_TO_ORDER',

  // input statuses
  BOL_SWITCH_TO_PAPER_INPUT: 'BOL_SWITCH_TO_PAPER_INPUT',
  BOL_SURRENDER_INPUT: 'BOL_SURRENDER_INPUT',
  BOL_NAME_HOLDER_TO_ORDER_INPUT: 'BOL_NAME_HOLDER_TO_ORDER_INPUT',

  // draft request statuses, not used in formMetaData or flowMap, but needed to track bbl status
  BOL_SWITCH_TO_PAPER_REQUEST: 'BOL_SWITCH_TO_PAPER_REQUEST',
  BOL_SURRENDER_REQUEST: 'BOL_SURRENDER_REQUEST',
  BOL_NAME_HOLDER_TO_ORDER_REQUEST: 'BOL_NAME_HOLDER_TO_ORDER_REQUEST'
};
