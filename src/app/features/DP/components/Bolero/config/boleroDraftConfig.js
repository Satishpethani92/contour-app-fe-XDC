import {
  BOLERO_DRAFT_FLOW,
  BOLERO_FORM_STATUS
} from '../../../../../constant/Bolero';
import { DRAFT_STATUS } from '../../../../../constant/Draft';
import {
  buildBoleroManagementPayload,
  buildBoleroManagementPayloadForSurrender,
  buildBoleroManagementPayloadForSwitchToPaper
} from '../boleroAction';

export const boleroDraftConfig = {
  [BOLERO_DRAFT_FLOW.SWITCH_TO_PAPER]: {
    [DRAFT_STATUS.VIEW]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST
    },
    [DRAFT_STATUS.EDIT]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_INPUT,
      argsBuilder: buildBoleroManagementPayloadForSwitchToPaper
    },
    [DRAFT_STATUS.VERIFY]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST
    },
    [DRAFT_STATUS.APPROVE]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST
    }
  },
  [BOLERO_DRAFT_FLOW.BOL_SWITCH_TO_PAPER]: {
    [DRAFT_STATUS.VIEW]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST
    },
    [DRAFT_STATUS.EDIT]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_INPUT,
      argsBuilder: buildBoleroManagementPayloadForSwitchToPaper
    },
    [DRAFT_STATUS.VERIFY]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST
    },
    [DRAFT_STATUS.APPROVE]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST
    }
  },
  [BOLERO_DRAFT_FLOW.SURRENDER]: {
    [DRAFT_STATUS.VIEW]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST
    },
    [DRAFT_STATUS.EDIT]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SURRENDER_INPUT,
      argsBuilder: buildBoleroManagementPayloadForSurrender
    },
    [DRAFT_STATUS.VERIFY]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST
    },
    [DRAFT_STATUS.APPROVE]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST
    }
  },
  [BOLERO_DRAFT_FLOW.BOL_SURRENDER]: {
    [DRAFT_STATUS.VIEW]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST
    },
    [DRAFT_STATUS.EDIT]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SURRENDER_INPUT,
      argsBuilder: buildBoleroManagementPayloadForSurrender
    },
    [DRAFT_STATUS.VERIFY]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST
    },
    [DRAFT_STATUS.APPROVE]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST
    }
  },
  [BOLERO_DRAFT_FLOW.NAME_HOLDER_TO_ORDER]: {
    [DRAFT_STATUS.VIEW]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER
    },
    [DRAFT_STATUS.EDIT]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER,
      argsBuilder: buildBoleroManagementPayload
    },
    [DRAFT_STATUS.VERIFY]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER
    },
    [DRAFT_STATUS.APPROVE]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER
    }
  },
  [BOLERO_DRAFT_FLOW.BOL_NAME_HOLDER_TO_ORDER]: {
    [DRAFT_STATUS.VIEW]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER
    },
    [DRAFT_STATUS.EDIT]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER,
      argsBuilder: buildBoleroManagementPayload
    },
    [DRAFT_STATUS.VERIFY]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER
    },
    [DRAFT_STATUS.APPROVE]: {
      useFormStatus: BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER
    }
  }
};
