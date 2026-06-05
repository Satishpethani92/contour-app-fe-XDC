import { DRAFT_STATUS, DRAFT_ACTION } from '../../constant/Draft';

export const draftFlowMap = {
  [DRAFT_STATUS.VIEW]: {
    hasComment: true,
    actions: []
  },
  [DRAFT_STATUS.EDIT]: {
    hasComment: true,
    actions: [
      {
        type: DRAFT_ACTION.DELETE,
        isPrimaryButton: true,
        confirmRequired: true,
        validate: false,
        revertToPreviousInput: false
      },
      {
        type: DRAFT_ACTION.UPDATE,
        isPrimaryButton: true,
        confirmRequired: true,
        validate: true,
        revertToPreviousInput: false
      }
    ]
  },
  [DRAFT_STATUS.VERIFY]: {
    hasComment: true,
    actions: [
      {
        type: DRAFT_ACTION.REJECT,
        isPrimaryButton: true,
        confirmRequired: true,
        validate: false,
        revertToPreviousInput: false
      },
      {
        type: DRAFT_ACTION.VERIFY,
        isPrimaryButton: true,
        confirmRequired: true,
        validate: false,
        revertToPreviousInput: false
      }
    ]
  },
  [DRAFT_STATUS.APPROVE]: {
    hasComment: true,
    actions: [
      {
        type: DRAFT_ACTION.REJECT,
        isPrimaryButton: true,
        confirmRequired: true,
        validate: false,
        revertToPreviousInput: false
      },
      {
        type: DRAFT_ACTION.APPROVE,
        isPrimaryButton: true,
        confirmRequired: true,
        validate: false,
        revertToPreviousInput: false
      }
    ]
  }
};
