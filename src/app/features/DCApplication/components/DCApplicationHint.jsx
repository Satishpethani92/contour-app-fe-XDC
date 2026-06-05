import { get } from 'lodash';
import React, { useEffect, useState } from 'react';
import LcStatusUtils from 'src/appv2/utils/LcStatusUtils';

import { HintWithComment } from '../../../components/Common/BaseHint';
import {
  DC_APPLICATION_DRAFT_FLOW,
  LC_STATUS
} from '../../../../appv2/constant/DCApplication';
import { DRAFT_STATUS } from '../../../constant/Draft';
import { USER_ROLE } from '../../../../appv2/constant/User';
import { userService, httpService } from '../../../services';
import { currentRoleFromLcParties } from 'src/appv2/utils/api/utils';

const getHintMessage = (
  locData,
  locAppData,
  draftActionFlow,
  form,
  issuanceStatus,
  canCancelDC
) => {
  const identity = userService.getIdentity();
  const lcUserRole = currentRoleFromLcParties(
    identity,
    get(locData, 'props.parties')
  );
  if (draftActionFlow) {
    return getHintMessageForDraft(draftActionFlow, form, {
      userRole: lcUserRole,
      beneficiaryResponse: locData.beneficiaryResponse
    });
  } else {
    if (userService.isMaker() && locData) {
      const lcResponse = locData?.lcResponse || locAppData?.lcResponse;
      const hasActiveAmendments =
        Array.isArray(locAppData?.amendments?.activeAmendments) &&
        locAppData.amendments.activeAmendments.length > 0;
      const canRequestConfirmation =
        locData?.props?.confirmation === 'MAY_ADD' &&
        lcResponse?.confirmingParty &&
        locData?.confirmation === false &&
        locData?.confirmationRequested === false &&
        !hasActiveAmendments;
      const key = getHintMessageFromStatus(
        issuanceStatus || locData.issuanceStatus,
        {
          userRole: lcUserRole,
          canUserMakeAction: LcStatusUtils.hasPartyAction({
            identities: locData?.nextResponseParties,
            roles: locData?.nextResponseRoles
          }),
          confirmation: locData.confirmation,
          isConfirmationRequested: locData.confirmationRequested,
          canCancelDC,
          canRequestConfirmation
        }
      );
      return { key };
    }
  }
  return null;
};

const DCApplicationHint = props => {
  const {
    locData,
    locAppData,
    draftActionFlow,
    form,
    draft,
    appLinId,
    issuanceStatus
  } = props;
  const [canCancelDC, setCanCancelDC] = useState(false);
  const draftComments = get(draft, 'action.draftComments');
  const draftValidatedBy = get(draft, 'action.validatedBy');
  const hintMessage = getHintMessage(
    locData,
    locAppData,
    draftActionFlow,
    form,
    issuanceStatus,
    canCancelDC
  );

  useEffect(() => {
    const checkIfCanCancelDC = async appLinId => {
      const lcCancellationResult = await httpService.canCancelLc(appLinId);
      if (lcCancellationResult?.id) {
        setCanCancelDC(true);
      }
    };
    if (
      userService.currentRole === USER_ROLE.issuingBank &&
      userService.isMaker() &&
      appLinId
    ) {
      checkIfCanCancelDC(appLinId);
    }
  }, [appLinId]);

  return (
    <HintWithComment
      hintMessage={hintMessage}
      draftActionFlow={draftActionFlow}
      draftComments={draftComments}
      draftValidatedBy={draftValidatedBy}
    />
  );
};

const getMessage = messageMap => key => {
  return get(messageMap, key);
};

const draftFlowHintMessageMap = {
  [DC_APPLICATION_DRAFT_FLOW.SEND_APPLICATION_TO_BENEFICIARY]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDraftDCToBeSentToBeneficiary',
      action: 'common.label.sentToBeneficiary'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDraftDCToBeSentToBeneficiary',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToSendDraftDCToBeneficiaryDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.LOC_APPROVE_CONFIRMATION]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDCConfirmationToBeAdded',
      action: 'common.label.requestedConfirmation'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDCConfirmationToBeAdded',
      action: 'common.label.verified'
    },
    confirmingBankDraftEdit: {
      key: 'common.Hint.text.actionToAddDCConfirmationDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.LOC_REJECT_CONFIRMATION]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDCConfirmationToBeRejected',
      action: 'common.label.rejectedConfirmation'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDCConfirmationToBeRejected',
      action: 'common.label.verified'
    },
    confirmingBankDraftEdit: {
      key: 'common.Hint.text.actionToRejectDCConfirmationDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.SUBMIT_APPLICATION_TO_ISSUING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDCApplicationToBeSubmittedToIssuingBank',
      action: 'common.label.submittedToIssuingBank'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDCApplicationToBeSubmittedToIssuingBank',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToSubmitDraftDCToIssuingBankDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.LOC_REQUEST_CONFIRMATION]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDCConfirmationRequestToBeSubmitted',
      action: 'common.label.requestedConfirmation'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDCConfirmationRequestToBeSubmitted',
      action: 'common.label.verified'
    },
    beneficiaryDraftEdit: {
      key: 'common.Hint.text.actionToRequestDCConfirmationDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION]: {
    [DRAFT_STATUS.VERIFY]: {
      ENDORSE: {
        key: 'common.Hint.text.reviewDraftDCToBeEndorsed',
        action: 'common.label.endorsed'
      },
      EDIT: {
        key: 'common.Hint.text.reviewDraftDCToBeReturnedToApplicant',
        action: 'common.label.returned'
      },
      REJECT: {
        key: 'common.Hint.text.reviewDraftDCToBeReturnedToApplicant',
        action: 'common.label.returned'
      },
      [USER_ROLE.applicant]: {
        key: 'common.Hint.text.reviewDraftDCToBeSentToBeneficiary',
        action: 'common.label.sentToBeneficiary'
      }
    },
    [DRAFT_STATUS.APPROVE]: {
      ENDORSE: {
        key: 'common.Hint.text.reviewDraftDCToBeEndorsed',
        action: 'common.label.verified'
      },
      EDIT: {
        key: 'common.Hint.text.reviewDraftDCToBeReturnedToApplicant',
        action: 'common.label.verified'
      },
      REJECT: {
        key: 'common.Hint.text.reviewDraftDCToBeReturnedToApplicant',
        action: 'common.label.verified'
      },
      [USER_ROLE.applicant]: {
        key: 'common.Hint.text.reviewDraftDCToBeSentToBeneficiary',
        action: 'common.label.verified'
      }
    },
    [DRAFT_STATUS.EDIT]: {
      [USER_ROLE.applicant]: {
        key: 'common.Hint.text.actionToSendDraftDCToBeneficiaryDeclined',
        action: 'common.label.declined'
      }
    },
    beneficiaryDraftEdit: {
      ENDORSE: {
        key: 'common.Hint.text.actionToEndorseDraftDCDeclined',
        action: 'common.label.declined'
      },
      EDIT: {
        key: 'common.Hint.text.actionToReturnDraftDCToApplicantDeclined',
        action: 'common.label.declined'
      },
      REJECT: {
        key: 'common.Hint.text.actionToReturnDraftDCToApplicantDeclined',
        action: 'common.label.declined'
      }
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION_TO_ISSUING_BANK]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDCApplicationToBeSubmittedToIssuingBank',
      action: 'common.label.submittedToIssuingBank'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDCApplicationToBeSubmittedToIssuingBank',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToSubmitDraftDCToIssuingBankDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.DISCARD_APPLICATION]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDraftDCToBeDiscarded',
      action: 'common.label.discarded'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDraftDCToBeDiscarded',
      action: 'common.label.verified'
    },
    [DRAFT_STATUS.EDIT]: {
      key: 'common.Hint.text.actionToDiscardDraftDCDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.ISSUING_BANK_ISSUE]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDCToBeIssued',
      action: 'common.label.issued'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDCToBeIssued',
      action: 'common.label.verified'
    },
    issuingBankDraftEdit: {
      key: 'common.Hint.text.actionToIssueDraftDCDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.BANK_REJECT]: {
    [DRAFT_STATUS.VERIFY]: {
      [USER_ROLE.issuingBank]: {
        key: 'common.Hint.text.reviewDCApplicationToBeReturnedToApplicant',
        action: 'common.label.returned'
      },
      [USER_ROLE.confirmingBank]: {
        key: 'common.Hint.text.reviewDCToBeRejected',
        action: 'common.label.rejected'
      },
      [USER_ROLE.availableWithBank]: {
        key: 'common.Hint.text.reviewDCToBeRejected',
        action: 'common.label.rejected'
      },
      [USER_ROLE.advisingBank]: {
        key: 'common.Hint.text.reviewDCToBeRejected',
        action: 'common.label.rejected'
      }
    },
    [DRAFT_STATUS.APPROVE]: {
      [USER_ROLE.issuingBank]: {
        key: 'common.Hint.text.reviewDCApplicationToBeReturnedToApplicant',
        action: 'common.label.verified'
      },
      [USER_ROLE.confirmingBank]: {
        key: 'common.Hint.text.reviewDCToBeRejected',
        action: 'common.label.verified'
      },
      [USER_ROLE.availableWithBank]: {
        key: 'common.Hint.text.reviewDCToBeRejected',
        action: 'common.label.verified'
      },
      [USER_ROLE.advisingBank]: {
        key: 'common.Hint.text.reviewDCToBeRejected',
        action: 'common.label.verified'
      }
    },
    issuingBankDraftEdit: {
      key: 'common.Hint.text.actionToReturnDraftDCToApplicantDeclined',
      action: 'common.label.declined'
    },
    confirmingBankDraftEdit: {
      key: 'common.Hint.text.actionToRejectDCDeclined',
      action: 'common.label.declined'
    },
    availableWithBankDraftEdit: {
      key: 'common.Hint.text.actionToRejectDCDeclined',
      action: 'common.label.declined'
    },
    advisingBankDraftEdit: {
      key: 'common.Hint.text.actionToRejectDCDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.CONFIRMING_BANK_ADVISE_WITH_CONFIRMATION]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDCToBeAdvisedWithConfirmation',
      action: 'common.label.advisedWithConfirmation'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDCToBeAdvisedWithConfirmation',
      action: 'common.label.verified'
    },
    confirmingBankDraftEdit: {
      key: 'common.Hint.text.actionToAdviseDCWithConfirmationDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.CONFIRMING_BANK_ADVISE_WITHOUT_CONFIRMATION]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDCToBeAdvisedWithoutConfirmation',
      action: 'common.label.advisedWithoutConfirmation'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDCToBeAdvisedWithoutConfirmation',
      action: 'common.label.verified'
    },
    confirmingBankDraftEdit: {
      key: 'common.Hint.text.actionToAdviseDCWithoutConfirmationDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.AVAILABLE_WITH_BANK_ADVISE]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDCToBeAdvised',
      action: 'common.label.advised'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDCToBeAdvised',
      action: 'common.label.verified'
    },
    availableWithBankDraftEdit: {
      key: 'common.Hint.text.actionToAdviseDCDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.ADVISING_BANK_ADVISE]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDCToBeAdvised',
      action: 'common.label.advised'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDCToBeAdvised',
      action: 'common.label.verified'
    },
    advisingBankDraftEdit: {
      key: 'common.Hint.text.actionToAdviseDCDeclined',
      action: 'common.label.declined'
    }
  },
  [DC_APPLICATION_DRAFT_FLOW.LOC_CANCEL]: {
    [DRAFT_STATUS.VERIFY]: {
      key: 'common.Hint.text.reviewDCToBeCancelled',
      action: 'common.label.cancelled'
    },
    [DRAFT_STATUS.APPROVE]: {
      key: 'common.Hint.text.reviewDCToBeCancelled',
      action: 'common.label.verified'
    },
    issuingBankDraftEdit: {
      key: 'common.Hint.text.actionToCancelDCDeclined',
      action: 'common.label.declined'
    }
  }
};

const getHintMessageForDraft = (
  draftActionFlow,
  status,
  { userRole, beneficiaryResponse }
) => {
  if (status === DRAFT_STATUS.VIEW) {
    return null;
  }
  const getDraftFlowHintMessage = getMessage(draftFlowHintMessageMap);
  switch (draftActionFlow) {
    case DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION:
      if (userRole === USER_ROLE.applicant) {
        // special case when beneficiary returns to applicant and applicant submits to beneficiary again
        return getDraftFlowHintMessage([draftActionFlow, status, userRole]);
      }
      if (
        status === DRAFT_STATUS.VERIFY ||
        status === DRAFT_STATUS.APPROVE ||
        status === 'beneficiaryDraftEdit'
      ) {
        if (beneficiaryResponse) {
          // from beneficiary, can be endorse, edit and reject
          return getDraftFlowHintMessage([
            draftActionFlow,
            status,
            beneficiaryResponse
          ]);
        } else {
          // from applicant, must be update
          return getDraftFlowHintMessage([draftActionFlow, status, 'EDIT']);
        }
      } else {
        return getDraftFlowHintMessage([draftActionFlow, status]);
      }
    case DC_APPLICATION_DRAFT_FLOW.BANK_REJECT:
      if (status === DRAFT_STATUS.VERIFY || status === DRAFT_STATUS.APPROVE) {
        return getDraftFlowHintMessage([draftActionFlow, status, userRole]);
      } else {
        return getDraftFlowHintMessage([draftActionFlow, status]);
      }
    default:
      return getDraftFlowHintMessage([draftActionFlow, status]);
  }
};

const statusHintMessageMap = {
  [LC_STATUS.issuance_submittedToBeneficiary]:
    'common.Hint.text.reviewDraftDCSentByApplicant',
  [LC_STATUS.issuance_submittedToIssuingBank]:
    'common.Hint.text.reviewDcApplicationSubmittedByApplicant',

  [LC_STATUS.issuance_updatedByBeneficiary]:
    'common.Hint.text.reviewDraftDCEditedByBeneficiary',
  [LC_STATUS.issuance_rejectedByBeneficiary]:
    'common.Hint.text.reviewDraftDCRejectedByBeneficiary',
  [LC_STATUS.issuance_endorsedByBeneficiary]:
    'common.Hint.text.reviewDraftDCEndorsedByBeneficiary',

  [LC_STATUS.issuance_rejectedByIssuingBank]:
    'common.Hint.text.reviewDcApplicationReturnedByIssuingBank',

  [LC_STATUS.issuance_submittedToConfirmingBank]:
    'common.Hint.text.reviewDcIssuedByIssuingBank',
  [LC_STATUS.issuance_submittedToAvailableWithBank]:
    'common.Hint.text.reviewDcIssuedByIssuingBank',
  [LC_STATUS.issuance_submittedToAdvisingBank]:
    'common.Hint.text.reviewDcIssuedByIssuingBank',

  issuance_ended: {
    [USER_ROLE.applicant]: 'common.Hint.text.requestAmendment',
    [USER_ROLE.beneficiary]:
      'common.Hint.text.requestAmendmentOrPresentDocuments'
  },
  issuance_ended_without_confirmation: {
    [USER_ROLE.applicant]: 'common.Hint.text.requestAmendment',
    [USER_ROLE.beneficiary]:
      'common.Hint.text.requestConfirmationAndAmendmentOrPresentDocuments'
  },
  issuance_ended_with_requested_confirmation: {
    [USER_ROLE.confirmingBank]:
      'common.Hint.text.reviewDCConfirmationRequestedByBeneficiary'
  },
  issuance_to_be_cancalled: 'common.Hint.text.cancelDC'
};

const getHintMessageFromStatus = (
  status,
  {
    userRole,
    canUserMakeAction,
    confirmation,
    isConfirmationRequested,
    canCancelDC,
    canRequestConfirmation
  }
) => {
  const getStatusHintMessage = getMessage(statusHintMessageMap);
  if (canCancelDC) {
    return getStatusHintMessage(['issuance_to_be_cancalled']);
  }
  switch (status) {
    case LC_STATUS.issuance_rejectedByConfirmingBank:
    case LC_STATUS.issuance_rejectedByAvailableWithBank:
    case LC_STATUS.issuance_rejectedByAdvisingBank:
    case LC_STATUS.issuance_advisedByAdvisingBank:
      if (confirmation === false) {
        if (isConfirmationRequested) {
          return getStatusHintMessage([
            'issuance_ended_with_requested_confirmation',
            userRole
          ]);
        } else if (canRequestConfirmation) {
          return getStatusHintMessage([
            'issuance_ended_without_confirmation',
            userRole
          ]);
        } else {
          return getStatusHintMessage(['issuance_ended', userRole]);
        }
      } else {
        if (userRole !== USER_ROLE.issuingBank) {
          return getStatusHintMessage(['issuance_ended', userRole]);
        }
      }
      break;
    default:
      if (canUserMakeAction) {
        return getStatusHintMessage([status]);
      }
  }
};

export default DCApplicationHint;
