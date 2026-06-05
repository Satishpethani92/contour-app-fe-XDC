import { get } from 'lodash';
import React from 'react';

import { HintWithComment } from '../../../components/Common/BaseHint';
import { DP_DRAFT_FLOW, DP_STATUS } from '../../../constant/DP';
import { DRAFT_STATUS } from '../../../constant/Draft';
import { ESS_DOCS_DRAFT_FLOW } from '../../../constant/EssDocs';
import { USER_ROLE } from '../../../../appv2/constant/User';
import { userService } from '../../../services';
import DPUtils from '../../../utils/DPUtils';
import { isBankABeforeBankBInDp } from '../../../utils/PartyUtils';

const getHintMessage = (status, draftActionFlow, dp) => {
  if (draftActionFlow) {
    return getHintMessageForDraft(draftActionFlow, status);
  } else {
    if (userService.isMaker() && dp) {
      const currentRole = DPUtils.getCurrentRoleFromDP(
        dp,
        userService.identity
      );
      const lastChangedByRole = DPUtils.getLastChangedRole(dp);
      const isNominatedBankAndConfirmingBank =
        lastChangedByRole === USER_ROLE.nominatedBank &&
        dp?._data?.nominatedBank &&
        dp?._data?.nominatedBank ===
          dp?._data?.partiesFromStates?.confirmingBank;
      const key = getHintMessageFromStatus(status, {
        currentRole,
        lastChangedByRole: isNominatedBankAndConfirmingBank
          ? USER_ROLE.confirmingBank
          : lastChangedByRole,
        canUserMakeAction: DPUtils.hasPartyAction(dp)
      });
      return { key };
    }
  }
  return null;
};

const DPHint = props => {
  const { status, draftActionFlow, dp } = props;
  const hintMessage = getHintMessage(status, draftActionFlow, dp);
  const draftComments = get(dp, 'drafts[0].action.draftComments');
  return (
    <HintWithComment
      hintMessage={hintMessage}
      draftActionFlow={draftActionFlow}
      draftComments={draftComments}
      draftValidatedBy={get(dp, 'drafts[0].action.validatedBy')}
    />
  );
};

const getMessage = messageMap => key => {
  return get(messageMap, key);
};

const draftFlowHintMessageMap = {
  [DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewPresentationDraftToBeSubmitted',
      action: 'common.label.submittedPresentation'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewPresentationDraftToBeSubmitted',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToSubmitPresentationDraftDeclined',
      action: 'common.label.declined'
    }
  },
  [DP_DRAFT_FLOW.BENEFICIARY_SUBMIT]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewPresentationDraftToBeSubmitted',
      action: 'common.label.submittedPresentation'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewPresentationDraftToBeSubmitted',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToSubmitPresentationDraftDeclined',
      action: 'common.label.declined'
    }
  },
  [DP_DRAFT_FLOW.APPLICANT_WAIVE_DISCREPANCIES]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDpDiscrepanciesAcceptedByMaker',
      action: 'common.label.acceptedAsDiscrepant'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDpDiscrepanciesAcceptedByMaker',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.reviewDpReturnedByCheckerApprover',
      action: 'common.label.declined'
    }
  },
  [DP_DRAFT_FLOW.APPLICANT_REJECT_DISCREPANCIES]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDpDiscrepanciesRejectedByMaker',
      action: 'common.label.rejectedAsDiscrepant'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDpDiscrepanciesRejectedByMaker',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.reviewDpReturnedByCheckerApprover',
      action: 'common.label.declined'
    }
  },
  [DP_DRAFT_FLOW.ISSUING_BANK_ACCEPT_PRESENTATION]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewPresentedDocumentsToBeAccepted',
      action: 'common.label.accepted'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewPresentedDocumentsToBeAccepted',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToAcceptPresentationDeclined',
      action: 'common.label.declined'
    }
  },
  [DP_DRAFT_FLOW.ISSUING_BANK_NOTIFY_DISCREPANCIES]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDpMarkedByMaker',
      action: 'common.label.accepted'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDpMarkedByMaker',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.reviewDpReturnedByCheckerApprover',
      action: 'common.label.declined'
    }
  },
  [DP_DRAFT_FLOW.ISSUING_BANK_ACCEPT_WAIVER]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDpDiscrepanciesAcceptedByMaker',
      action: 'common.label.acceptedWaiver'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDpDiscrepanciesAcceptedByMaker',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.reviewDpReturnedByCheckerApprover',
      action: 'common.label.declined'
    }
  },
  [DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewPaymentDueDateToBeSet',
      action: 'common.button.setPaymentDueDate'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewPaymentDueDateToBeSet',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToSetPaymentDueDateDeclined',
      action: 'common.label.declined'
    }
  },
  [DP_DRAFT_FLOW.ISSUING_BANK_RELEASE_DOCUMENTS]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDocumentsToBeReleased',
      action: 'common.label.releasedDocuments'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDocumentsToBeReleased',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToReleaseDocumentsDeclined',
      action: 'common.label.declined'
    }
  },
  [DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewPaymentDueDateToBeSetAndDocumentsToBeReleased',
      action: 'common.label.setPaymentDueDateAndReleasedDocuments'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewPaymentDueDateToBeSetAndDocumentsToBeReleased',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToSetPaymentDueDateAndReleaseDocumentsDeclined',
      action: 'common.label.declined'
    }
  },
  [DP_DRAFT_FLOW.ISSUING_BANK_CLOSE]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDpClosedByMaker',
      action: 'common.label.closed'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDpClosedByMaker',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.reviewDpReturnedByCheckerApprover',
      action: 'common.label.declined'
    }
  },
  [DP_DRAFT_FLOW.BANK_FORWARD]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewPresentedDocumentsToBeForwarded',
      action: 'common.label.forwarded'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewPresentedDocumentsToBeForwarded',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToForwardPresentationDeclined',
      action: 'common.label.declined'
    }
  },
  [DP_DRAFT_FLOW.BANK_RETURN]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewPresentedDocumentsToBeReturned',
      action: 'common.label.returned'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewPresentedDocumentsToBeReturned',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToReturnPresentationDeclined',
      action: 'common.label.declined'
    }
  },
  [ESS_DOCS_DRAFT_FLOW.SURRENDER]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewEssDocsToBeSurrendered',
      action: 'common.label.surrendered'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewEssDocsToBeSurrendered',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToSurrenderEssDocsDeclined',
      action: 'common.label.declined'
    }
  },
  [ESS_DOCS_DRAFT_FLOW.REVERT_ENDORSEMENT]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewEssDocsToBeReverted',
      action: 'common.label.acknowledgedAndRevertedEndorsements'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewEssDocsToBeReverted',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToRevertEssDocsDeclined',
      action: 'common.label.declined'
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

const statusHintMessageMap = {
  [DP_STATUS.BANK_TO_REVIEW]: {
    RETURNED: {
      [USER_ROLE.confirmingBank]:
        'common.Hint.text.reviewDpReturnedByRequestedConfirmationParty',
      [USER_ROLE.nominatedBank]:
        'common.Hint.text.reviewDpReturnedByNominatedBank',
      [USER_ROLE.presentingBank]:
        'common.Hint.text.reviewDpReturnedByPresentingBank',
      [USER_ROLE.issuingBank]: 'common.Hint.text.reviewDpReturnedByIssuingBank',
      [USER_ROLE.beneficiary]:
        'common.Hint.text.reviewDocumentsSubmittedByPresenter'
    },
    FORWARDED: {
      [USER_ROLE.beneficiary]:
        'common.Hint.text.reviewDpSubmittedByBeneficiary',
      [USER_ROLE.confirmingBank]:
        'common.Hint.text.reviewDpForwardedByRequestedConfirmationParty',
      [USER_ROLE.nominatedBank]:
        'common.Hint.text.reviewDpForwardedByNominatedBank',
      [USER_ROLE.presentingBank]:
        'common.Hint.text.reviewDpForwardedByPresentingBank',
      [USER_ROLE.issuingBank]: 'common.Hint.text.reviewDpReturnedByIssuingBank' // IMPOSSIBLE BE FORWARDED BY ISSUING BANK
    }
  },
  [DP_STATUS.BENEFICIARY_TO_RESUBMIT]: {
    [USER_ROLE.confirmingBank]:
      'common.Hint.text.reviewDpReturnedByRequestedConfirmationParty',
    [USER_ROLE.nominatedBank]:
      'common.Hint.text.reviewDpReturnedByNominatedBank',
    [USER_ROLE.presentingBank]:
      'common.Hint.text.reviewDpReturnedByPresentingBank',
    [USER_ROLE.issuingBank]: 'common.Hint.text.reviewDpReturnedByIssuingBank'
  },
  [DP_STATUS.APPLICANT_TO_REVIEW_DISCREPANCIES]:
    'common.Hint.text.reviewDpMarkedByIssuingBank',
  [DP_STATUS.APPLICANT_WAIVED_DISCREPANCIES]:
    'common.Hint.text.reviewDpDiscrepanciesAcceptedByApplicant',
  [DP_STATUS.APPLICANT_REJECTED_DISCREPANCIES]:
    'common.Hint.text.reviewDpDiscrepanciesRejectedByApplicant',

  [DP_STATUS.ISSUING_BANK_ACCEPTED]: 'common.Hint.text.setPaymentDueDate',
  [DP_STATUS.ISSUING_BANK_SET_DUEDATE]:
    'common.Hint.text.releaseDocumentsToApplicant'
};

const getHintMessageFromStatus = (
  status,
  { currentRole, lastChangedByRole, canUserMakeAction }
) => {
  const getStatusHintMessage = getMessage(statusHintMessageMap);
  switch (status) {
    case DP_STATUS.BANK_TO_REVIEW:
      if (canUserMakeAction) {
        const dpLastAuditState = isBankABeforeBankBInDp(
          currentRole,
          lastChangedByRole
        )
          ? 'RETURNED'
          : 'FORWARDED';

        return getStatusHintMessage([
          status,
          dpLastAuditState,
          lastChangedByRole
        ]);
      }
      break;
    case DP_STATUS.BENEFICIARY_TO_RESUBMIT:
      if (canUserMakeAction) {
        return getStatusHintMessage([status, lastChangedByRole]);
      }
      break;
    default:
      if (canUserMakeAction) {
        return getStatusHintMessage([status]);
      }
  }
};

export default DPHint;
