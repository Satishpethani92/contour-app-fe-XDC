import { get } from 'lodash';
import React from 'react';

import BaseHint from '../../../components/Common/BaseHint';
import { BOLERO_DRAFT_FLOW } from '../../../constant/Bolero';
import { DRAFT_STATUS } from '../../../constant/Draft';
import { userService } from '../../../services';

const getHintMessage = (status, draftActionFlow) => {
  if (draftActionFlow) {
    return getHintMessageForDraft(draftActionFlow, status);
  } else {
    if (!userService.isMaker()) {
      return null;
    }
    const key =
      status === 'bolero_nameHolderToOrder'
        ? 'common.Hint.text.nameHolderToOrder'
        : null;
    return { key };
  }
};

const LegacyHint = props => {
  const { status, draftActionFlow, messageParams } = this.props;
  const hintMessage = getHintMessage(status, draftActionFlow);
  if (!hintMessage) {
    return null;
  }

  return <BaseHint message={hintMessage?.key} params={messageParams} />;
};

const getMessage = messageMap => key => {
  return get(messageMap, key);
};

const draftFlowHintMessageMap = {
  [BOLERO_DRAFT_FLOW.NAME_HOLDER_TO_ORDER]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewToOrderPartyRenamedByMaker',
      action: 'common.button.accept'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewToOrderPartyRenamedByMaker',
      action: 'common.button.verify'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.reviewToOrderPartyRejectedByCheckerApprover',
      action: 'common.button.decline'
    }
  },
  [BOLERO_DRAFT_FLOW.BOL_NAME_HOLDER_TO_ORDER]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewToOrderPartyRenamedByMaker',
      action: 'common.button.accept'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewToOrderPartyRenamedByMaker',
      action: 'common.button.verify'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.reviewToOrderPartyRejectedByCheckerApprover',
      action: 'common.button.decline'
    }
  },
  [BOLERO_DRAFT_FLOW.SWITCH_TO_PAPER]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewSwitchedToPaperByMaker',
      action: 'common.button.accept'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewSwitchedToPaperByMaker',
      action: 'common.button.verify'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.reviewSwitchedToPaperRejectedByCheckerApprover',
      action: 'common.button.decline'
    }
  },
  [BOLERO_DRAFT_FLOW.BOL_SWITCH_TO_PAPER]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewSwitchedToPaperByMaker',
      action: 'common.button.accept'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewSwitchedToPaperByMaker',
      action: 'common.button.verify'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.reviewSwitchedToPaperRejectedByCheckerApprover',
      action: 'common.button.decline'
    }
  },
  [BOLERO_DRAFT_FLOW.SURRENDER]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewBoleroBillSurrenderedByMaker',
      action: 'common.button.accept'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewBoleroBillSurrenderedByMaker',
      action: 'common.button.verify'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.reviewSurrenderedRejectedByCheckerApprover',
      action: 'common.button.decline'
    }
  },
  [BOLERO_DRAFT_FLOW.BOL_SURRENDER]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewBoleroBillSurrenderedByMaker',
      action: 'common.button.accept'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewBoleroBillSurrenderedByMaker',
      action: 'common.button.verify'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.reviewBoleroBillRejectedByCheckerApprover',
      action: 'common.button.decline'
    }
  }
};

const getHintMessageForDraft = (draftActionFlow, status) => {
  if (status === DRAFT_STATUS.VIEW) {
    return null;
  }
  const getDraftFlowHintMessage = getMessage(draftFlowHintMessageMap);
  return getDraftFlowHintMessage([draftActionFlow, status]);
};

export default LegacyHint;
