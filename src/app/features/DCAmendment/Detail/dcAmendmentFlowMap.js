import { ACTION_CONFIRM_BY } from '../../../constant/common';
import {
  AMENDMENT_STATUS,
  DC_AMENDMENT_ACTION_TYPE
} from '../../../constant/DCAmendment';
import { DRAFT_ACTION, DRAFT_STATUS } from '../../../constant/Draft';
import { USER_ROLE } from '../../../../appv2/constant/User';

export const dcAmendmentFlowMap = {
  /**
   * Draft flow
   */
  [DRAFT_STATUS.VIEW]: {
    actions: []
  },
  [DRAFT_STATUS.EDIT]: {
    actions: [
      {
        label: 'common.button.discard',
        type: DRAFT_ACTION.DELETE,
        isPrimaryButton: true,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.MODAL,
        validate: false
      },
      {
        label: 'common.button.update',
        type: DC_AMENDMENT_ACTION_TYPE.TRY_DRAFT_EDIT,
        isPrimaryButton: true,
        validate: false
      }
    ]
  },
  [DRAFT_STATUS.VERIFY]: {
    actions: [
      {
        label: 'common.button.decline',
        type: DRAFT_ACTION.REJECT,
        isPrimaryButton: true,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.MODAL,
        validate: false
      },
      {
        label: 'common.button.verify',
        type: DRAFT_ACTION.VERIFY,
        isPrimaryButton: true,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.MODAL,
        validate: false
      }
    ]
  },
  [DRAFT_STATUS.APPROVE]: {
    actions: [
      {
        label: 'common.button.decline',
        type: DRAFT_ACTION.REJECT,
        isPrimaryButton: true,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.MODAL,
        validate: false
      },
      {
        label: 'common.button.approve',
        type: DRAFT_ACTION.APPROVE,
        isPrimaryButton: true,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.MODAL,
        validate: false
      }
    ]
  },
  [AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName]: {
    actions: [
      {
        label: 'common.button.cancel',
        type: DC_AMENDMENT_ACTION_TYPE.BACK_TO_DRAFT_EDIT,
        isPrimaryButton: false,
        confirmRequired: false,
        validate: false,
        revertToPreviousInput: true
      },
      {
        label: 'common.button.update',
        type: DRAFT_ACTION.UPDATE,
        isPrimaryButton: true,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        validate: true
      }
    ]
  },

  /**
   * Negotiation
   */
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName]: {
    roleHasActions: USER_ROLE.applicant,
    actions: [
      {
        label: 'common.button.return',
        type: DC_AMENDMENT_ACTION_TYPE.REJECT_NEGOTIATION_BY_APPLICANT,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: false,
        validate: false,
        conditions: {
          amendmentInitiatedBy: USER_ROLE.beneficiary
        }
      },
      {
        label: 'common.button.discard',
        type: DC_AMENDMENT_ACTION_TYPE.DISCARD_AMENDMENT_BY_APPLICANT,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: false,
        validate: false,
        conditions: {
          amendmentInitiatedBy: USER_ROLE.applicant
        }
      },
      {
        label: 'common.button.submitToIssuingBank',
        type: DC_AMENDMENT_ACTION_TYPE.SUBMIT_TO_ISSUING_BANK,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: true,
        conditions: {
          lastChangedBy: USER_ROLE.beneficiary
        }
      },
      {
        label: 'common.button.edit',
        type: DC_AMENDMENT_ACTION_TYPE.MOVE_TO_EDIT_APPLICANT,
        confirmRequired: false,
        isPrimaryButton: true,
        validate: false
      }
    ]
  },
  [AMENDMENT_STATUS.EDIT_APPLICANT.formName]: {
    roleHasActions: USER_ROLE.applicant,
    actions: [
      {
        label: 'common.button.cancel',
        type: DC_AMENDMENT_ACTION_TYPE.BACK_TO_NEGOTIATION_APPLICANT,
        confirmRequired: false,
        isPrimaryButton: false,
        validate: false,
        revertToPreviousInput: true
      },
      {
        label: 'common.button.sendToBeneficiary',
        type: DC_AMENDMENT_ACTION_TYPE.SEND_TO_BENEFICIARY,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: true
      },
      {
        label: 'common.button.submitToIssuingBank',
        type: DC_AMENDMENT_ACTION_TYPE.SUBMIT_TO_ISSUING_BANK,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: true
      }
    ]
  },
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY.formName]: {
    roleHasActions: USER_ROLE.beneficiary,
    actions: [
      {
        label: 'common.button.return',
        type: DC_AMENDMENT_ACTION_TYPE.REJECT_NEGOTIATION_BY_BENEFICIARY,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: false,
        conditions: {
          amendmentInitiatedBy: USER_ROLE.applicant
        }
      },
      {
        label: 'common.button.discard',
        type: DC_AMENDMENT_ACTION_TYPE.DISCARD_AMENDMENT_BY_BENEFICIARY,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: false,
        conditions: {
          amendmentInitiatedBy: USER_ROLE.beneficiary
        }
      },
      {
        label: 'common.button.edit',
        type: DC_AMENDMENT_ACTION_TYPE.MOVE_TO_EDIT_BENEFICIARY,
        confirmRequired: false,
        isPrimaryButton: true,
        validate: false
      },
      {
        label: 'common.button.endorse',
        type: DC_AMENDMENT_ACTION_TYPE.ENDORSE_NEGOTIATION_BY_BENEFICIARY,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: false
      }
    ]
  },
  [AMENDMENT_STATUS.EDIT_BENEFICIARY.formName]: {
    roleHasActions: USER_ROLE.beneficiary,
    actions: [
      {
        label: 'common.button.cancel',
        type: DC_AMENDMENT_ACTION_TYPE.BACK_TO_NEGOTIATION_BENEFICIARY,
        confirmRequired: false,
        isPrimaryButton: false,
        validate: false,
        revertToPreviousInput: true
      },
      {
        label: 'common.button.return',
        type: DC_AMENDMENT_ACTION_TYPE.SEND_TO_APPLICANT,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: true
      }
    ]
  },
  [AMENDMENT_STATUS.ENDORSEMENT_ISSUING_BANK.formName]: {
    roleHasActions: USER_ROLE.issuingBank,
    actions: [
      {
        label: 'common.button.return',
        type: DC_AMENDMENT_ACTION_TYPE.REJECT_ISSUANCE,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: false
      },
      {
        label: 'common.button.issue',
        type: DC_AMENDMENT_ACTION_TYPE.ACCEPT_ISSUANCE,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: false
      }
    ]
  },
  // [AMENDMENT_STATUS.ENDORSEMENT_ISSUING_BANK_INPUT.formName]: {
  //     roleHasActions: USER_ROLE.issuingBank,
  //     actions: [
  //         {
  //             type: DC_AMENDMENT_ACTION_TYPE.BACK_TO_ISSUANCE,
  //             confirmRequired: false,
  //             isPrimaryButton: false,
  //             validate: false,
  //         },
  //         {
  //             type: DC_AMENDMENT_ACTION_TYPE.ACCEPT_ISSUANCE,
  //             confirmRequired: true,
  //             isPrimaryButton: true,
  //             validate: true,
  //         },
  //     ]
  // },

  /**
   * Endorsement
   */
  [AMENDMENT_STATUS.ENDORSEMENT_PREV_CONFIRMING_BANK.formName]: {
    roleHasActions: USER_ROLE.prevConfirmingBank,
    actions: [
      {
        label: 'common.button.reject',
        type: DC_AMENDMENT_ACTION_TYPE.REJECT_BY_PREV_CONFIRMING_BANK,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: false
      },
      {
        label: 'common.button.advise',
        type: DC_AMENDMENT_ACTION_TYPE.ADVISE_BY_PREV_CONFIRMING_BANK,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: false
      }
    ]
  },
  [AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK.formName]: {
    roleHasActions: USER_ROLE.confirmingBank,
    actions: [
      {
        label: 'common.button.reject',
        type: DC_AMENDMENT_ACTION_TYPE.REJECT_BY_CONFIRMING_BANK,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: false
      },
      {
        label: 'common.button.adviseWithoutConfirmation',
        type: DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_WITHOUT_CONFIRMATION_BY_CONFIRMING_BANK,
        isPrimaryButton: true,
        validate: false
      },
      {
        label: 'common.button.adviseWithConfirmation',
        type: DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_WITH_CONFIRMATION_BY_CONFIRMING_BANK,
        isPrimaryButton: true,
        validate: false
      }
    ]
  },
  [AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK_WITH_CONFIRMATION_INPUT
    .formName]: {
    roleHasActions: USER_ROLE.confirmingBank,
    actions: [
      {
        label: 'common.button.cancel',
        type: DC_AMENDMENT_ACTION_TYPE.BACK_TO_CONFIRMING_BANK_ENDORSEMENT,
        confirmRequired: false,
        isPrimaryButton: false,
        validate: false,
        revertToPreviousInput: true
      },
      {
        label: 'common.button.preview',
        type: DC_AMENDMENT_ACTION_TYPE.ADVISE_WITH_CONFIRMATION_BY_NEW_CONFIRMING_BANK,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: true
      }
    ]
  },
  [AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK_WITHOUT_CONFIRMATION_INPUT
    .formName]: {
    roleHasActions: USER_ROLE.confirmingBank,
    actions: [
      {
        label: 'common.button.cancel',
        type: DC_AMENDMENT_ACTION_TYPE.BACK_TO_CONFIRMING_BANK_ENDORSEMENT,
        confirmRequired: false,
        isPrimaryButton: false,
        validate: false,
        revertToPreviousInput: true
      },
      {
        label: 'common.button.preview',
        type: DC_AMENDMENT_ACTION_TYPE.ADVISE_WITHOUT_CONFIRMATION_BY_NEW_CONFIRMING_BANK,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: true
      }
    ]
  },
  [AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK.formName]: {
    roleHasActions: USER_ROLE.availableWithBank,
    actions: [
      {
        label: 'common.button.reject',
        type: DC_AMENDMENT_ACTION_TYPE.REJECT_BY_AVAILABLE_WITH_BANK,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: false
      },
      {
        label: 'common.button.advise',
        type: DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_BY_AVAILABLE_WITH_BANK,
        isPrimaryButton: true,
        validate: false
      }
    ]
  },
  [AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK_INPUT.formName]: {
    roleHasActions: USER_ROLE.availableWithBank,
    actions: [
      {
        label: 'common.button.cancel',
        type: DC_AMENDMENT_ACTION_TYPE.BACK_TO_AVAILABLE_WITH_BANK_ENDORSEMENT,
        confirmRequired: false,
        isPrimaryButton: false,
        validate: false,
        revertToPreviousInput: true
      },
      {
        label: 'common.button.preview',
        type: DC_AMENDMENT_ACTION_TYPE.ADVISE_BY_NEW_AVAILABLE_WITH_BANK,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: true
      }
    ]
  },
  [AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK.formName]: {
    roleHasActions: USER_ROLE.advisingBank,
    actions: [
      {
        label: 'common.button.reject',
        type: DC_AMENDMENT_ACTION_TYPE.REJECT_BY_ADVISING_BANK,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: false
      },
      {
        label: 'common.button.advise',
        type: DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_BY_ADVISING_BANK,
        isPrimaryButton: true,
        validate: false
      }
    ]
  },
  [AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK_INPUT.formName]: {
    roleHasActions: USER_ROLE.advisingBank,
    actions: [
      {
        label: 'common.button.cancel',
        type: DC_AMENDMENT_ACTION_TYPE.BACK_TO_ADVISING_BANK_ENDORSEMENT,
        confirmRequired: false,
        isPrimaryButton: false,
        validate: false,
        revertToPreviousInput: true
      },
      {
        label: 'common.button.preview',
        type: DC_AMENDMENT_ACTION_TYPE.ADVISE_BY_NEW_ADVISING_BANK,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: true
      }
    ]
  },

  /**
   * Conclusion
   */
  [AMENDMENT_STATUS.CONCLUSION.formName]: {
    roleHasActions: USER_ROLE.beneficiary,
    actions: [
      {
        label: 'common.button.reject',
        type: DC_AMENDMENT_ACTION_TYPE.REJECT_CONFIRMATION,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: false
      },
      {
        label: 'common.button.accept',
        type: DC_AMENDMENT_ACTION_TYPE.ACCEPT_CONFIRMATION,
        confirmRequired: true,
        confirmBy: ACTION_CONFIRM_BY.PREVIEW,
        isPrimaryButton: true,
        validate: false
      }
    ]
  }
};
