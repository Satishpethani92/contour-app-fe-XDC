import { get } from 'lodash';

import { createDraftActionMap } from '../../../../components/Form/draftAction';
import {
  copyPreviousToCurrentForm,
  updateForm
} from '../../../../components/Form/redux/formSlice';
import {
  AMENDMENT_STATUS,
  DC_AMENDMENT_ACTION_TYPE
} from '../../../../constant/DCAmendment';
import { DRAFT_ACTION, DRAFT_STATUS } from '../../../../constant/Draft';
import { httpService, uploadAttachments } from '../../../../services';
import {
  mapStateToAdvisingBankEndorsementPayload,
  mapStateToAmendmentProposalPayload,
  mapStateToAvailableWithBankEndorsementPayload,
  mapStateToConfirmingBankEndorsementPayload,
  mapStateToIssuingBankEndorsementPayload
} from '../../../../utils/dcAmendment/DcAmendmentMapper';
import LocAmendUtils from '../../../../utils/dcAmendment/LocAmendUtils';
import {
  buildArgs,
  buildDraftComment,
  composePayloadBuilders,
  submitWithIdAndPayload
} from '../../../../utils/PayloadUtils';

import { setDcAmendmentActionStatus } from './dcAmendmentDetailSlice';
import {
  dcAmendmentAndOrDraftSelector,
  dcAmendmentRefSelector
} from './selector';

const DC_LIST_PATH = '/ui/request/lclist';
const dcAmendmentDraftActionMap = createDraftActionMap(DC_LIST_PATH);

const resetDcAmendmentForm = () => dispatch => {
  dispatch(copyPreviousToCurrentForm());
};

const moveTo = nextActionStatus => () => dispatch => {
  dispatch(setDcAmendmentActionStatus(nextActionStatus));
};

const tryDraftEdit = argsMapper => (dispatch, getState) => {
  const state = getState();
  const draftFlow = state.form.draftFlow;

  if (LocAmendUtils.shouldShowDraftEditForm(draftFlow)) {
    dispatch(
      setDcAmendmentActionStatus(AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName)
    );
  } else {
    dispatch(dcAmendmentDraftActionMap[DRAFT_ACTION.UPDATE].fn(argsMapper));
  }
};

const rejectNegotiationByApplicant = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    dcAmendmentRefSelector,
    composePayloadBuilders(buildDraftComment, buildArgs()),
    httpService.rejectAmendmentByApplicant
  );
};

const endorseNegotiationByBeneficiary = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    dcAmendmentRefSelector,
    composePayloadBuilders(buildDraftComment, buildArgs()),
    httpService.acceptAmendmentByBeneficiary
  );
};

const rejectNegotiationByBeneficiary = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    dcAmendmentRefSelector,
    composePayloadBuilders(buildDraftComment, buildArgs()),
    httpService.rejectAmendmentByBeneficiary
  );
};

const sendToApplicant = () => async (dispatch, getState) => {
  const state = getState();
  const files = await uploadAttachments(
    get(state.form.current, 'attachments', [])
  );
  await submitWithIdAndPayload(
    state,
    dcAmendmentRefSelector,
    composePayloadBuilders(
      buildDraftComment,
      buildArgs(mapStateToAmendmentProposalPayload(files))
    ),
    httpService.editAmendmentToApplicant
  );
};

const sendToBeneficiary = () => async (dispatch, getState) => {
  const state = getState();
  const files = await uploadAttachments(
    get(state.form.current, 'attachments', [])
  );
  await submitWithIdAndPayload(
    state,
    dcAmendmentRefSelector,
    composePayloadBuilders(
      buildDraftComment,
      buildArgs(mapStateToAmendmentProposalPayload(files))
    ),
    httpService.editAmendmentToBeneficiary
  );
};

const sendToIssuingBank = () => async (dispatch, getState) => {
  const state = getState();
  const files = await uploadAttachments(
    get(state.form.current, 'attachments', [])
  );
  await submitWithIdAndPayload(
    state,
    dcAmendmentRefSelector,
    composePayloadBuilders(
      buildDraftComment,
      buildArgs(mapStateToAmendmentProposalPayload(files))
    ),
    httpService.editAmendmentToIssuer
  );
};

const acceptIssuance = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    dcAmendmentRefSelector,
    composePayloadBuilders(
      buildDraftComment,
      buildArgs(mapStateToIssuingBankEndorsementPayload)
    ),
    httpService.endorseAmendmentByBank
  );
};

const rejectIssuance = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    dcAmendmentRefSelector,
    composePayloadBuilders(buildDraftComment, buildArgs()),
    httpService.returnAmendmentByIssuer
  );
};

const adviseByPrevConfirmingBank = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    dcAmendmentRefSelector,
    composePayloadBuilders(buildDraftComment, buildArgs()),
    httpService.endorseAmendmentByBank
  );
};

const rejectAdvise = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    dcAmendmentRefSelector,
    composePayloadBuilders(buildDraftComment, buildArgs()),
    httpService.rejectAmendmentByBank
  );
};

const adviseByConfirmingBank =
  (withConfirmation, isNewBank) => () => async (dispatch, getState) => {
    await submitWithIdAndPayload(
      getState(),
      dcAmendmentRefSelector,
      composePayloadBuilders(
        buildDraftComment,
        buildArgs(
          mapStateToConfirmingBankEndorsementPayload(
            withConfirmation,
            isNewBank
          )
        )
      ),
      httpService.endorseAmendmentByBank
    );
  };

const tryAdviseByConfirmingBank =
  withConfirmation => () => async (dispatch, getState) => {
    const state = getState();
    const dcAmendment = dcAmendmentAndOrDraftSelector(state);

    if (LocAmendUtils.shouldShowConfirmingBankEndorsementForm(dcAmendment)) {
      dispatch(
        updateForm({
          ...state.form.current,
          confirmedLcRef: ''
        })
      );
      if (withConfirmation) {
        dispatch(
          moveTo(
            AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK_WITH_CONFIRMATION_INPUT
              .formName
          )()
        );
      } else {
        dispatch(
          moveTo(
            AMENDMENT_STATUS
              .ENDORSEMENT_CONFIRMING_BANK_WITHOUT_CONFIRMATION_INPUT.formName
          )()
        );
      }
    } else {
      await dispatch(adviseByConfirmingBank(withConfirmation, false)());
    }
  };

const adviseByAvailableWithBank =
  isNewBank => () => async (dispatch, getState) => {
    await submitWithIdAndPayload(
      getState(),
      dcAmendmentRefSelector,
      composePayloadBuilders(
        buildDraftComment,
        buildArgs(mapStateToAvailableWithBankEndorsementPayload(isNewBank))
      ),
      httpService.endorseAmendmentByBank
    );
  };

const tryAdviseByAvailableWithBank = () => async (dispatch, getState) => {
  const state = getState();
  const dcAmendment = dcAmendmentAndOrDraftSelector(state);

  if (LocAmendUtils.shouldShowAvailableWithBankEndorsementForm(dcAmendment)) {
    dispatch(
      updateForm({
        ...state.form.current,
        availableWithLCRef: ''
      })
    );
    dispatch(
      moveTo(AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK_INPUT.formName)()
    );
  } else {
    await dispatch(adviseByAvailableWithBank(false)());
  }
};

const adviseByAdvisingBank = isNewBank => () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    dcAmendmentRefSelector,
    composePayloadBuilders(
      buildDraftComment,
      buildArgs(mapStateToAdvisingBankEndorsementPayload(isNewBank))
    ),
    httpService.endorseAmendmentByBank
  );
};

const tryAdviseByAdvisingBank = () => async (dispatch, getState) => {
  const state = getState();
  const dcAmendment = dcAmendmentAndOrDraftSelector(state);

  if (LocAmendUtils.shouldShowAdvisingBankEndorsementForm(dcAmendment)) {
    dispatch(
      updateForm({
        ...state.form.current,
        advisedLCRef: ''
      })
    );
    dispatch(
      moveTo(AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK_INPUT.formName)()
    );
  } else {
    await dispatch(adviseByAdvisingBank(false)());
  }
};

const acceptConfirmation = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    dcAmendmentRefSelector,
    composePayloadBuilders(buildDraftComment, buildArgs()),
    httpService.confirmAmendmentByBeneficiary
  );
};

const rejectConfirmation = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    dcAmendmentRefSelector,
    composePayloadBuilders(buildDraftComment, buildArgs()),
    httpService.rejectConfirmingAmendmentByBeneficiary
  );
};

export const dcAmendmentActions = {
  ...dcAmendmentDraftActionMap,

  [DC_AMENDMENT_ACTION_TYPE.RESET_FORM]: {
    fn: resetDcAmendmentForm
  },
  [DC_AMENDMENT_ACTION_TYPE.TRY_DRAFT_EDIT]: {
    fn: tryDraftEdit,
    tryRedirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.BACK_TO_DRAFT_EDIT]: {
    fn: moveTo(DRAFT_STATUS.EDIT)
  },

  [DC_AMENDMENT_ACTION_TYPE.MOVE_TO_EDIT_APPLICANT]: {
    fn: moveTo(AMENDMENT_STATUS.EDIT_APPLICANT.formName)
  },
  [DC_AMENDMENT_ACTION_TYPE.BACK_TO_NEGOTIATION_APPLICANT]: {
    fn: moveTo(AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName)
  },
  [DC_AMENDMENT_ACTION_TYPE.MOVE_TO_EDIT_BENEFICIARY]: {
    fn: moveTo(AMENDMENT_STATUS.EDIT_BENEFICIARY.formName)
  },
  [DC_AMENDMENT_ACTION_TYPE.BACK_TO_NEGOTIATION_BENEFICIARY]: {
    fn: moveTo(AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY.formName)
  },
  [DC_AMENDMENT_ACTION_TYPE.REJECT_NEGOTIATION_BY_APPLICANT]: {
    fn: rejectNegotiationByApplicant,
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.DISCARD_AMENDMENT_BY_APPLICANT]: {
    fn: rejectNegotiationByApplicant,
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.ENDORSE_NEGOTIATION_BY_BENEFICIARY]: {
    fn: endorseNegotiationByBeneficiary,
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.REJECT_NEGOTIATION_BY_BENEFICIARY]: {
    fn: rejectNegotiationByBeneficiary,
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.DISCARD_AMENDMENT_BY_BENEFICIARY]: {
    fn: rejectNegotiationByBeneficiary,
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.SEND_TO_APPLICANT]: {
    fn: sendToApplicant,
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.SEND_TO_BENEFICIARY]: {
    fn: sendToBeneficiary,
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.SUBMIT_TO_ISSUING_BANK]: {
    fn: sendToIssuingBank,
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.ACCEPT_ISSUANCE]: {
    fn: acceptIssuance,
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.REJECT_ISSUANCE]: {
    fn: rejectIssuance,
    redirectTo: DC_LIST_PATH
  },

  [DC_AMENDMENT_ACTION_TYPE.ADVISE_BY_PREV_CONFIRMING_BANK]: {
    fn: adviseByPrevConfirmingBank,
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.REJECT_BY_PREV_CONFIRMING_BANK]: {
    fn: rejectAdvise,
    redirectTo: DC_LIST_PATH
  },

  [DC_AMENDMENT_ACTION_TYPE.ADVISE_WITH_CONFIRMATION_BY_NEW_CONFIRMING_BANK]: {
    fn: adviseByConfirmingBank(true, true),
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_WITH_CONFIRMATION_BY_CONFIRMING_BANK]: {
    fn: tryAdviseByConfirmingBank(true),
    tryRedirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.ADVISE_WITHOUT_CONFIRMATION_BY_NEW_CONFIRMING_BANK]:
    {
      fn: adviseByConfirmingBank(false, true),
      redirectTo: DC_LIST_PATH
    },
  [DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_WITHOUT_CONFIRMATION_BY_CONFIRMING_BANK]:
    {
      fn: tryAdviseByConfirmingBank(false),
      tryRedirectTo: DC_LIST_PATH
    },
  [DC_AMENDMENT_ACTION_TYPE.BACK_TO_CONFIRMING_BANK_ENDORSEMENT]: {
    fn: moveTo(AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK.formName)
  },
  [DC_AMENDMENT_ACTION_TYPE.REJECT_BY_CONFIRMING_BANK]: {
    fn: rejectAdvise,
    redirectTo: DC_LIST_PATH
  },

  [DC_AMENDMENT_ACTION_TYPE.ADVISE_BY_NEW_AVAILABLE_WITH_BANK]: {
    fn: adviseByAvailableWithBank(true),
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_BY_AVAILABLE_WITH_BANK]: {
    fn: tryAdviseByAvailableWithBank,
    tryRedirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.BACK_TO_AVAILABLE_WITH_BANK_ENDORSEMENT]: {
    fn: moveTo(AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK.formName)
  },
  [DC_AMENDMENT_ACTION_TYPE.REJECT_BY_AVAILABLE_WITH_BANK]: {
    fn: rejectAdvise,
    redirectTo: DC_LIST_PATH
  },

  [DC_AMENDMENT_ACTION_TYPE.ADVISE_BY_NEW_ADVISING_BANK]: {
    fn: adviseByAdvisingBank(true),
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_BY_ADVISING_BANK]: {
    fn: tryAdviseByAdvisingBank,
    tryRedirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.BACK_TO_ADVISING_BANK_ENDORSEMENT]: {
    fn: moveTo(AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK.formName)
  },
  [DC_AMENDMENT_ACTION_TYPE.REJECT_BY_ADVISING_BANK]: {
    fn: rejectAdvise,
    redirectTo: DC_LIST_PATH
  },

  [DC_AMENDMENT_ACTION_TYPE.ACCEPT_CONFIRMATION]: {
    fn: acceptConfirmation,
    redirectTo: DC_LIST_PATH
  },
  [DC_AMENDMENT_ACTION_TYPE.REJECT_CONFIRMATION]: {
    fn: rejectConfirmation,
    redirectTo: DC_LIST_PATH
  }
};
