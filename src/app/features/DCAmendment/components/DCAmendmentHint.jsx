import { get } from 'lodash';
import React from 'react';

import { HintWithComment } from '../../../components/Common/BaseHint';
import {
  AMENDMENT_STATUS,
  DC_AMENDMENT_DRAFT_FLOW,
  DC_AMENDMENT_RESPONSE
} from '../../../constant/DCAmendment';
import { DRAFT_STATUS } from '../../../constant/Draft';
import { USER_ROLE } from '../../../../appv2/constant/User';
import { userService } from '../../../services';
import LocAmendUtils from '../../../utils/dcAmendment/LocAmendUtils';

const getHintMessage = (status, draftActionFlow, locAmend) => {
  const hasPartyAction = LocAmendUtils.hasPartyAction(locAmend);
  if (draftActionFlow) {
    return getHintMessageForDraft(draftActionFlow, status, hasPartyAction);
  } else {
    if (userService.isMaker() && locAmend) {
      const lastChangedByRole = LocAmendUtils.getLastChangedRole(locAmend);
      const lastChangedByAction = get(locAmend, [
        '_data',
        'amendmentResponse',
        lastChangedByRole
      ]);
      const key = getHintMessageFromStatus(status, {
        lastChangedByRole,
        lastChangedByAction,
        canUserMakeAction: hasPartyAction
      });
      return { key };
    }
  }
  return null;
};

const DCAmendmentHint = props => {
  const { status, draftActionFlow, locAmend } = props;
  const hintMessage = getHintMessage(status, draftActionFlow, locAmend);
  const draftComments = get(locAmend, 'drafts[0].action.draftComments');
  return (
    <HintWithComment
      hintMessage={hintMessage}
      draftActionFlow={draftActionFlow}
      draftComments={draftComments}
      draftValidatedBy={get(locAmend, 'drafts[0].action.validatedBy')}
    />
  );
};

const getMessage = messageMap => key => {
  return get(messageMap, key);
};

const draftFlowHintMessageMap = {
  [DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_APPLICANT]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeSentToApplicant',
      action: 'common.label.sentToApplicant'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeSentToApplicant',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToSendDraftAmendmentToApplicantDeclined',
      action: 'common.label.declined'
    },
    [AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName]: {
      key: 'common.Hint.text.actionToSendDraftAmendmentToApplicantDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_BENEFICIARY]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeSentToBeneficiary',
      action: 'common.label.sentToBeneficiary'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeSentToBeneficiary',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToSendDraftAmendmentToBeneficiaryDeclined',
      action: 'common.label.declined'
    },
    [AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName]: {
      key: 'common.Hint.text.actionToSendDraftAmendmentToBeneficiaryDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_ISSUING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeSubmittedToIssuingBank',
      action: 'common.label.submittedToIssuingBank'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeSubmittedToIssuingBank',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToSubmitAmendmentToIssuingBankDeclined',
      action: 'common.label.declined'
    },
    [AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName]: {
      key: 'common.Hint.text.actionToSubmitAmendmentToIssuingBankDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeReturnedToBeneficiary',
      action: 'common.label.returned'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeReturnedToBeneficiary',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToReturnDraftAmendmentToBeneficiaryDeclined',
      action: 'common.label.declined'
    },
    [AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName]: {
      key: 'common.Hint.text.actionToReturnDraftAmendmentToBeneficiaryDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeSubmittedToIssuingBank',
      action: 'common.label.submittedToIssuingBank'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeSubmittedToIssuingBank',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToSubmitAmendmentToIssuingBankDeclined',
      action: 'common.label.declined'
    },
    [AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName]: {
      key: 'common.Hint.text.actionToSubmitAmendmentToIssuingBankDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_REJECT_AMENDMENT_REJECT]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeReturnedToBeneficiary',
      action: 'common.label.returned'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeReturnedToBeneficiary',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToReturnDraftAmendmentToBeneficiaryDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_REJECT_AMENDMENT_DISCARD]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeDiscarded',
      action: 'common.label.discarded'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeDiscarded',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToDiscardDraftAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_SUBMIT_AMENDMENT]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeEndorsed',
      action: 'common.label.endorsed'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeEndorsed',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToEndorseDraftAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_ACCEPT]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeEndorsed',
      action: 'common.label.endorsed'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeEndorsed',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToEndorseDraftAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_REJECT]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeReturnedToApplicant',
      action: 'common.label.returned'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeReturnedToApplicant',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToReturnDraftAmendmentToApplicantDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_DISCARD]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeDiscarded',
      action: 'common.label.discarded'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeDiscarded',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToDiscardDraftAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_EDIT]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeReturnedToApplicant',
      action: 'common.label.returned'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDraftAmendmentToBeReturnedToApplicant',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToReturnDraftAmendmentToApplicantDeclined',
      action: 'common.label.declined'
    },
    [AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName]: {
      key: 'common.Hint.text.actionToReturnDraftAmendmentToApplicantDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.ISSUER_ENDORSEMENT_RETURN]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeReturned',
      action: 'common.label.returned'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeReturned',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToReturnAmendmentToApplicantDeclined',
      action: 'common.label.declined'
    }
  },

  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_ISSUING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeIssued',
      action: 'common.label.issued'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeIssued',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToIssueAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_PREV_CONFIRMING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvised',
      action: 'common.label.advised'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvised',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToAdviseAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_CONFIRMING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvisedWithConfirmation',
      action: 'common.label.advisedWithConfirmation'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvisedWithConfirmation',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToAdviseAmendmentWithConfirmationDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_CONFIRMING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvisedWithoutConfirmation',
      action: 'common.label.advisedWithoutConfirmation'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvisedWithoutConfirmation',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToAdviseAmendmentWithoutConfirmationDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvisedWithConfirmation',
      action: 'common.label.advisedWithConfirmation'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvisedWithConfirmation',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToAdviseAmendmentWithConfirmationDeclined',
      action: 'common.label.declined'
    },
    [AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName]: {
      key: 'common.Hint.text.actionToAdviseAmendmentWithConfirmationDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK]:
    {
      [DRAFT_STATUS.VERIFY]: {
        key: 'common.Hint.text.reviewAmendmentToBeAdvisedWithoutConfirmation',
        action: 'common.label.advisedWithoutConfirmation'
      },
      [DRAFT_STATUS.APPROVE]: {
        key: 'common.Hint.text.reviewAmendmentToBeAdvisedWithoutConfirmation',
        action: 'common.label.verified'
      },
      [DRAFT_STATUS.EDIT]: {
        key: 'common.Hint.text.actionToAdviseAmendmentWithoutConfirmationDeclined',
        action: 'common.label.declined'
      },
      [AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName]: {
        key: 'common.Hint.text.actionToAdviseAmendmentWithoutConfirmationDeclined',
        action: 'common.label.declined'
      }
    },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_AVAILABLE_WITH_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvised',
      action: 'common.label.advised'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvised',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToAdviseAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvised',
      action: 'common.label.advised'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvised',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToAdviseAmendmentDeclined',
      action: 'common.label.declined'
    },
    [AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName]: {
      key: 'common.Hint.text.actionToAdviseAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_ADVISING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvised',
      action: 'common.label.advised'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvised',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToAdviseAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_ADVISING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvised',
      action: 'common.label.advised'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeAdvised',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToAdviseAmendmentDeclined',
      action: 'common.label.declined'
    },
    [AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName]: {
      key: 'common.Hint.text.actionToAdviseAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_PREV_CONFIRMING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeRejected',
      action: 'common.label.rejected'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeRejected',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToRejectAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_CONFIRMING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeRejected',
      action: 'common.label.rejected'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeRejected',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToRejectAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_AVAILABLE_WITH_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeRejected',
      action: 'common.label.rejected'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeRejected',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToRejectAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_ADVISING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeRejected',
      action: 'common.label.rejected'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeRejected',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToRejectAmendmentDeclined',
      action: 'common.label.declined'
    }
  },

  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_ACCEPT_LOC_AMENDMENT]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeAccepted',
      action: 'common.label.accepted'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeAccepted',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToAcceptAmendmentDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_REJECT_LOC_AMENDMENT]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewAmendmentToBeRejected',
      action: 'common.label.rejected'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewAmendmentToBeRejected',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToRejectAmendmentDeclined',
      action: 'common.label.declined'
    }
  }
};

const getHintMessageForDraft = (draftActionFlow, status, hasPartyAction) => {
  if (!hasPartyAction || status === DRAFT_STATUS.VIEW) {
    return null;
  }
  const getDraftFlowHintMessage = getMessage(draftFlowHintMessageMap);
  return getDraftFlowHintMessage([draftActionFlow, status]);
};

const statusHintMessageMap = {
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName]: {
    [USER_ROLE.beneficiary]: {
      [DC_AMENDMENT_RESPONSE.APPLIED]:
        'common.Hint.text.reviewDraftAmendmentSentByBeneficiary',
      [DC_AMENDMENT_RESPONSE.ENDORSE]:
        'common.Hint.text.reviewDraftAmendmentEndorsedByBeneficiary',
      [DC_AMENDMENT_RESPONSE.EDIT]:
        'common.Hint.text.reviewDraftAmendmentEditedByBeneficiary',
      [DC_AMENDMENT_RESPONSE.REJECT]:
        'common.Hint.text.reviewDraftAmendmentReturnedByBeneficiary'
    },
    [USER_ROLE.issuingBank]:
      'common.Hint.text.reviewAmendmentRequestReturnedByIssuingBank'
  },
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY.formName]: {
    [USER_ROLE.applicant]: {
      [DC_AMENDMENT_RESPONSE.APPLIED]:
        'common.Hint.text.reviewDraftAmendmentSentByApplicant',
      [DC_AMENDMENT_RESPONSE.EDIT]:
        'common.Hint.text.reviewDraftAmendmentEditedByApplicant',
      [DC_AMENDMENT_RESPONSE.REJECT]:
        'common.Hint.text.reviewDraftAmendmentReturnedByApplicant'
    }
  },
  [AMENDMENT_STATUS.ENDORSEMENT_ISSUING_BANK.formName]:
    'common.Hint.text.reviewAmendmentRequestedByApplicant',
  [AMENDMENT_STATUS.ENDORSEMENT_PREV_CONFIRMING_BANK.formName]:
    'common.Hint.text.reviewAmendmentIssuedByIssuingBank',
  [AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK.formName]:
    'common.Hint.text.reviewAmendmentIssuedByIssuingBank',
  [AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK.formName]:
    'common.Hint.text.reviewAmendmentIssuedByIssuingBank',
  [AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK.formName]:
    'common.Hint.text.reviewAmendmentIssuedByIssuingBank',
  [AMENDMENT_STATUS.CONCLUSION.formName]:
    'common.Hint.text.reviewAmendmentIssuedByIssuingBank'
};

const getHintMessageFromStatus = (
  status,
  { lastChangedByRole, lastChangedByAction, canUserMakeAction }
) => {
  const getStatusHintMessage = getMessage(statusHintMessageMap);
  switch (status) {
    case AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName:
      if (canUserMakeAction) {
        if (lastChangedByRole === USER_ROLE.beneficiary) {
          return getStatusHintMessage([
            status,
            lastChangedByRole,
            lastChangedByAction
          ]);
        } else {
          return getStatusHintMessage([status, lastChangedByRole]);
        }
      }
      break;
    case AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY.formName:
      if (canUserMakeAction) {
        return getStatusHintMessage([
          status,
          lastChangedByRole,
          lastChangedByAction
        ]);
      }
      break;
    default:
      if (canUserMakeAction) {
        return getStatusHintMessage([status]);
      }
  }
};

export default DCAmendmentHint;
