import { DRAFT_ACTION, DRAFT_STATUS } from '../../constant/Draft';
import {
  GUARANTEE_ACTION_TYPE,
  GUARANTEE_CLAIM_ACTION_TYPE,
  GUARANTEE_EXTENSION_ACTION_TYPE
} from '../../constant/guarantee/actionType';
import { GUARANTEE_ERROR } from '../../constant/guarantee/error';
import {
  GUARANTEE_CLAIM_STATUS,
  GUARANTEE_EXTENSION_STATUS,
  GUARANTEE_STATUS
} from '../../constant/guarantee/status';
import { USER_ROLE } from '../../../appv2/constant/User';

export const guaranteeTranslation = {
  [USER_ROLE.applicant]: 'Applicant',
  [USER_ROLE.beneficiary]: 'Beneficiary',
  [USER_ROLE.issuingBank]: 'Issuing bank',
  [USER_ROLE.advisingBank]: 'Advising bank',

  [GUARANTEE_STATUS.INITIAL]: {
    mainStatus: 'Draft',
    header: 'Create guarantee'
  },
  [GUARANTEE_STATUS.DRAFTED]: {
    mainStatus: 'Drafted',
    subStatus: 'Applicant to edit',
    header: 'Create guarantee'
  },
  [GUARANTEE_STATUS.PROPOSED]: {
    mainStatus: 'Proposed',
    subStatus: 'Beneficiary to review',
    header: 'Review guarantee'
  },
  [GUARANTEE_STATUS.ACCEPTED_BY_BENEFICIARY]: {
    mainStatus: 'Accepted by beneficiary',
    subStatus: 'Issuing bank to review',
    header: 'Review guarantee'
  },
  [GUARANTEE_STATUS.REJECTED_BY_BENEFICIARY]: {
    mainStatus: 'Returned by beneficiary',
    subStatus: 'Applicant to edit',
    header: 'Edit guarantee'
  },
  [GUARANTEE_STATUS.REQUEST_FOR_ISSUANCE]: {
    mainStatus: 'Request for issuance',
    subStatus: 'Issuing bank to review',
    header: 'Review guarantee'
  },
  [GUARANTEE_STATUS.ISSUED]: {
    mainStatus: 'Issued',
    subStatus: 'Advising bank to review',
    header: 'Review guarantee'
  },
  [GUARANTEE_STATUS.ISSUED_AND_ADVISED]: {
    mainStatus: 'Issued',
    header: 'Guarantee Detail'
  },
  [GUARANTEE_STATUS.RETURNED_BY_ISSUING_BANK]: {
    mainStatus: 'Returned by issuing bank',
    subStatus: 'Applicant to edit',
    header: 'Edit guarantee'
  },
  [GUARANTEE_STATUS.ADVISED_WITH_CONFIRMATION]: {
    mainStatus: 'Advised with confirmation',
    header: 'Guarantee Detail'
  },
  [GUARANTEE_STATUS.ADVISED_WITHOUT_CONFIRMATION]: {
    mainStatus: 'Advised without confirmation',
    header: 'Guarantee Detail'
  },
  [GUARANTEE_STATUS.ISSUED_NOT_ADVISED]: {
    mainStatus: 'Issued',
    header: 'Guarantee Detail'
  },

  [GUARANTEE_CLAIM_STATUS.CLAIM_INPUT]: {
    header: 'Create claim',
    mainStatus: 'Draft',
    subStatus: 'Draft'
  },
  [GUARANTEE_CLAIM_STATUS.CLAIM_REQUESTED_TO_ISSUING_BANK]: {
    header: 'Review claim',
    mainStatus: 'Claim requested',
    subStatus: 'Issuing bank to review'
  },
  [GUARANTEE_CLAIM_STATUS.CLAIM_REQUESTED_TO_ADVISING_BANK]: {
    header: 'Review claim',
    mainStatus: 'Claim requested',
    subStatus: 'Advising bank to review'
  },
  [GUARANTEE_CLAIM_STATUS.CLAIM_ADVISED_BY_ADVISING_BANK]: {
    header: 'Review claim',
    mainStatus: 'Honoured by advising bank',
    subStatus: 'Issuing bank to review'
  },
  [GUARANTEE_CLAIM_STATUS.CLAIM_RETURNED_BY_ADVISING_BANK]: {
    header: 'Edit claim',
    mainStatus: 'Returned by advising bank',
    subStatus: 'Beneficiary to edit'
  },
  [GUARANTEE_CLAIM_STATUS.CLAIM_SETTLED]: {
    header: 'View claim',
    mainStatus: 'Settled'
  },
  [GUARANTEE_CLAIM_STATUS.CLAIM_RETURNED_BY_ISSUING_BANK_TO_ADVISING_BANK]: {
    header: 'Review claim',
    mainStatus: 'Returned by issuing bank',
    subStatus: 'Advising bank to review'
  },
  [GUARANTEE_CLAIM_STATUS.CLAIM_RETURNED_BY_ISSUING_BANK_TO_BENEFICIARY]: {
    header: 'Edit claim',
    mainStatus: 'Returned by issuing bank',
    subStatus: 'Beneficiary to edit'
  },

  [GUARANTEE_EXTENSION_STATUS.EXTENSION_INPUT]: {
    header: 'Extend guarantee'
  },
  [GUARANTEE_EXTENSION_STATUS.EXTENSION_REQUESTED]: {
    mainStatus: 'Extension requested',
    subStatus: 'Applicant to review',
    header: 'Extend guarantee'
  },
  [GUARANTEE_EXTENSION_STATUS.EXTENSION_ACCEPTED_BY_APPLICANT]: {
    mainStatus: 'Extension accepted by applicant',
    subStatus: 'Issuing bank to review',
    header: 'Extend guarantee'
  },
  [GUARANTEE_EXTENSION_STATUS.EXTENSION_REJECTED_BY_APPLICANT]: {
    mainStatus: 'Extension rejected',
    header: 'Guarantee Detail'
  },
  [GUARANTEE_EXTENSION_STATUS.EXTENSION_EXTENDED_BY_ISSUER]: {
    mainStatus: 'Extended',
    subStatus: 'Advising bank to review',
    header: 'Extend guarantee'
  },
  [GUARANTEE_EXTENSION_STATUS.EXTENSION_EXTENDED_AND_ADVISED_BY_ISSUER]: {
    mainStatus: 'Extended',
    header: 'Guarantee Detail'
  },
  [GUARANTEE_EXTENSION_STATUS.EXTENSION_REJECTED_BY_ISSUER]: {
    mainStatus: 'Extension rejected',
    header: 'Guarantee Detail'
  },
  [GUARANTEE_EXTENSION_STATUS.EXTENSION_WITH_CONFIRMATION]: {
    mainStatus: 'Extension with confirmation',
    header: 'Guarantee Detail'
  },
  [GUARANTEE_EXTENSION_STATUS.EXTENSION_WITHOUT_CONFIRMATION]: {
    mainStatus: 'Extension without confirmation',
    header: 'Guarantee Detail'
  },
  [DRAFT_STATUS.EDIT]: {
    subStatus: 'Maker to review'
  },
  [DRAFT_STATUS.VERIFY]: {
    subStatus: 'Checker to review'
  },
  [DRAFT_STATUS.APPROVE]: {
    subStatus: 'Approver to review'
  },

  button: {
    confirm: 'Confirm',
    back: 'Back'
  },

  common: {
    button: {
      confirm: 'Confirm',
      back: 'Back',
      submit: 'Submit'
    }
  },

  [DRAFT_ACTION.VERIFY]: 'Verify',
  [DRAFT_ACTION.APPROVE]: 'Approve',
  [DRAFT_ACTION.REJECT]: 'Reject',
  [DRAFT_ACTION.UPDATE]: 'Update',
  [DRAFT_ACTION.DELETE]: 'Delete',

  [GUARANTEE_ACTION_TYPE.RESET_FORM]: 'Reset',
  [GUARANTEE_ACTION_TYPE.SAVE_DRAFT]: 'Save draft',
  [GUARANTEE_ACTION_TYPE.REQUEST_ISSUANCE]: 'Request issuance',
  [GUARANTEE_ACTION_TYPE.PROPOSE]: 'Propose',
  [GUARANTEE_ACTION_TYPE.ENDORSE]: 'Endorse',
  [GUARANTEE_ACTION_TYPE.RETURN_TO_APPLICANT_BY_BENEFICIARY]: 'Return',
  [GUARANTEE_ACTION_TYPE.ISSUE_AND_ADVISE]: 'Issue',
  [GUARANTEE_ACTION_TYPE.ISSUE]: 'Issue',
  [GUARANTEE_ACTION_TYPE.RETURN_TO_APPLICANT_BY_ISSUING_BANK]: 'Return',
  [GUARANTEE_ACTION_TYPE.ADVISE_WITH_CONFIRMATION]: 'Advise with confirmation',
  [GUARANTEE_ACTION_TYPE.ADVISE_WITHOUT_CONFIRMATION]:
    'Advise without confirmation',
  [GUARANTEE_ACTION_TYPE.REJECT_BY_ADVISING_BANK]: 'Reject',

  [GUARANTEE_CLAIM_ACTION_TYPE.MOVE_TO_CLAIM]: 'Claim',
  [GUARANTEE_CLAIM_ACTION_TYPE.RESET_FORM]: 'Reset',
  [GUARANTEE_CLAIM_ACTION_TYPE.REQUEST_CLAIM]: 'Request claim',
  [GUARANTEE_CLAIM_ACTION_TYPE.RESUBMIT_CLAIM]: 'Request claim',
  [GUARANTEE_CLAIM_ACTION_TYPE.SETTLE]: 'Pay',
  [GUARANTEE_CLAIM_ACTION_TYPE.SETTLE_WITH_PAYMENT_DUE_DATE]: 'Pay',
  [GUARANTEE_CLAIM_ACTION_TYPE.RETURN_BY_ISSUING_BANK]: 'Return',
  [GUARANTEE_CLAIM_ACTION_TYPE.HONOUR]: 'Honour',
  [GUARANTEE_CLAIM_ACTION_TYPE.RETURN_BY_ADVISING_BANK]: 'Return',

  [GUARANTEE_EXTENSION_ACTION_TYPE.ACCEPT_BY_APPLICANT]: 'Accept',
  [GUARANTEE_EXTENSION_ACTION_TYPE.REJECT_BY_APPLICANT]: 'Reject',
  [GUARANTEE_EXTENSION_ACTION_TYPE.MOVE_TO_EXTENSION]: 'Extend',
  [GUARANTEE_EXTENSION_ACTION_TYPE.REQUEST_EXTENSION]: 'Request extension',
  [GUARANTEE_EXTENSION_ACTION_TYPE.ACCEPT_BY_ISSUING_BANK]: 'Accept',
  [GUARANTEE_EXTENSION_ACTION_TYPE.REJECT_BY_ISSUING_BANK]: 'Reject',
  [GUARANTEE_EXTENSION_ACTION_TYPE.ADD_CONFIRMATION]: 'Add confirmation',
  [GUARANTEE_EXTENSION_ACTION_TYPE.REJECT_CONFIRMATION]: 'Reject confirmation',

  [GUARANTEE_ERROR.REQUIRED]: '{fieldLabel}',
  [GUARANTEE_ERROR.SHOULD_NOT_SAME_AS_ISSUING_BANK]:
    '{fieldLabel} should not be the same as Issuing bank.',
  [GUARANTEE_ERROR.SHOULD_AFTER_REQUESTED_DATE]:
    'Invalid {fieldLabel}. {fieldLabel} should be later than the Requested date.',
  [GUARANTEE_ERROR.PHONE_COUNTRY_CODE_REQUIRED]:
    'Country code for {fieldLabel}.',
  [GUARANTEE_ERROR.PHONE_NUMBER_REQUIRED]: 'Phone number for {fieldLabel}.',
  [GUARANTEE_ERROR.CURRENCY_REQUIRED]: 'Currency',
  [GUARANTEE_ERROR.AMOUNT_REQUIRED]: 'Amount',
  [GUARANTEE_ERROR.DRAWN_AMOUNT_EXCEEDS_GUARANTEE_AMOUNT]:
    'Drawing amount exceeds guaranteed amount.',
  [GUARANTEE_ERROR.SHOULD_AFTER_NOW]:
    'Invalid {fieldLabel}. {fieldLabel} should be after today.',
  [GUARANTEE_ERROR.CLAIM_EXPIRY_DATE_SHOULD_AFTER_GUARANTEE_EXPIRY_DATE]:
    'Claim expiry date cannot be set earlier than the guarantee expiry date.',
  [GUARANTEE_ERROR.GENERIC_ERROR]: '{fieldLabel}: {errorCode}.'
};
