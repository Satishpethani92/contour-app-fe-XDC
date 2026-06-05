import { draftFlowMap } from '../../../../../components/Form/draftFlowMap';
import {
  BOLERO_ACTION,
  BOLERO_FORM_STATUS
} from '../../../../../constant/Bolero';

export const boleroFlowMap = {
  ...draftFlowMap,
  [BOLERO_FORM_STATUS.BOL_ACTIVE]: {
    actions: [
      {
        type: BOLERO_ACTION.MOVE_TO_SWITCH_TO_PAPER_INPUT,
        isPrimaryButton: true,
        confirmRequired: false,
        validate: false,
        revertToPreviousInput: false,
        conditions: {
          isMakerOnly: true,
          canSwitchToPaper: true
        }
      },
      {
        type: BOLERO_ACTION.MOVE_TO_SURRENDER_INPUT,
        isPrimaryButton: true,
        confirmRequired: false,
        validate: false,
        revertToPreviousInput: false,
        conditions: {
          isMakerOnly: true,
          canSurrender: true
        }
      },
      {
        type: BOLERO_ACTION.MOVE_TO_NAME_HOLDER_TO_ORDER,
        isPrimaryButton: true,
        confirmRequired: false,
        validate: false,
        revertToPreviousInput: false,
        conditions: {
          isMakerOnly: true,
          canNameHolderToOrder: true
        }
      }
    ]
  },
  [BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER]: {
    actions: []
  },
  [BOLERO_FORM_STATUS.BOL_SURRENDERED]: {
    actions: []
  },
  [BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER]: {
    highlightDiff: true,
    actions: []
  },

  [BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_INPUT]: {
    actions: [
      {
        type: BOLERO_ACTION.BACK_TO_ACTIVE_VIEW,
        isPrimaryButton: false,
        confirmRequired: false,
        validate: false,
        revertToPreviousInput: true,
        conditions: {
          isMakerOnly: true
        }
      },
      {
        type: BOLERO_ACTION.SWITCH_TO_PAPER,
        isPrimaryButton: true,
        confirmRequired: true,
        validate: false,
        revertToPreviousInput: false,
        conditions: {
          isMakerOnly: true
        }
      }
    ]
  },
  [BOLERO_FORM_STATUS.BOL_SURRENDER_INPUT]: {
    actions: [
      {
        type: BOLERO_ACTION.BACK_TO_ACTIVE_VIEW,
        isPrimaryButton: false,
        confirmRequired: false,
        validate: false,
        revertToPreviousInput: true,
        conditions: {
          isMakerOnly: true
        }
      },
      {
        type: BOLERO_ACTION.SURRENDER,
        isPrimaryButton: true,
        confirmRequired: true,
        validate: false,
        revertToPreviousInput: false,
        conditions: {
          isMakerOnly: true
        }
      }
    ]
  },
  [BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_INPUT]: {
    highlightDiff: true,
    actions: [
      {
        type: BOLERO_ACTION.BACK_TO_ACTIVE_VIEW,
        isPrimaryButton: false,
        confirmRequired: false,
        validate: false,
        revertToPreviousInput: true,
        conditions: {
          isMakerOnly: true
        }
      },
      {
        type: BOLERO_ACTION.NAME_HOLDER_TO_ORDER,
        isPrimaryButton: true,
        confirmRequired: false,
        validate: false,
        revertToPreviousInput: false,
        conditions: {
          isMakerOnly: true
        }
      }
    ]
  },

  [BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST]: {
    actions: []
  },
  [BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST]: {
    actions: []
  }
};
