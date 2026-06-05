import { get } from 'lodash';

import {
  confirmAction,
  copyPreviousToCurrentForm,
  resetForm,
  setActionToBeConfirmed,
  setComment,
  setDraft,
  setFormDisabled,
  setPreviousForm,
  setValidationResult
} from '../../../../components/Form/redux/formSlice';
import { ACTION_CONFIRM_BY } from '../../../../constant/common';
import { DC_AMENDMENT_ACTION_TYPE } from '../../../../constant/DCAmendment';
import { LcPipe } from '../../../../pipes';
import { browserService, draftService } from '../../../../services';
import { mergeLocAmendDraftIntoLcForm } from '../../../../utils/dcAmendment/DcAmendmentMapper';
import {
  dcAmendmentErrorMapToJson,
  validateDcAmendment
} from '../../../../utils/dcAmendment/DcAmendmentValidation';
import LocAmendUtils from '../../../../utils/dcAmendment/LocAmendUtils';

import { dcAmendmentActions } from './dcAmendmentActions';
import { dcAmendmentAndOrDraftSelector } from './selector';

export const initializeDcAmendmentForm = dcAmendment => dispatch => {
  dispatch(resetForm());

  const locAmendDraftObj = LocAmendUtils.getDraftObjFromAndOrDraft(dcAmendment);
  if (get(dcAmendment, '_data.props')) {
    dispatch(
      setPreviousForm(
        mergeLocAmendDraftIntoLcForm(
          LcPipe.toForm(get(dcAmendment, '_data.props')),
          locAmendDraftObj
        )
      )
    );
  } else {
    dispatch(
      setPreviousForm(mergeLocAmendDraftIntoLcForm(null, locAmendDraftObj))
    );
  }
  dispatch(
    setPreviousForm(
      mergeLocAmendDraftIntoLcForm(
        LcPipe.toForm(get(dcAmendment, '_data.props', {})),
        locAmendDraftObj
      )
    )
  );
  dispatch(copyPreviousToCurrentForm());
  dispatch(setDraft(locAmendDraftObj));
};

export const dispatchDcAmendmentAction =
  (action, history) => async (dispatch, getState) => {
    const state = getState();

    dispatch(setFormDisabled(true));

    if (action.revertToPreviousInput) {
      dispatch(copyPreviousToCurrentForm());
    }

    let isValid = true;
    if (action.validate) {
      const formData = state.form.current;
      const draftFlow = state.form.draftFlow;

      const validationResult = validateDcAmendment(
        formData,
        action.type,
        draftFlow
      );
      const serializedValidationResult = {
        ...validationResult,
        errors: {
          errorMap: dcAmendmentErrorMapToJson(
            validationResult?.errors?.errorMap
          )
        }
      };
      dispatch(setValidationResult(serializedValidationResult));
      if (!validationResult.isValid) {
        dispatch(setFormDisabled(false));
        browserService.scrollToTop();
        return;
      }
    }

    if (isValid) {
      if (testIsConfirmRequired(state, action)) {
        if (action.confirmBy === ACTION_CONFIRM_BY.MODAL) {
          try {
            const comment = await draftService.launchConfirmDraftModal(
              action.type
            );
            dispatch(setComment({ value: comment }));
            dispatch(confirmAction(dcAmendmentActions, action, history));
          } catch (e) {
            dispatch(setFormDisabled(false));
          }
        } else {
          dispatch(setActionToBeConfirmed(action));
        }
      } else {
        dispatch(confirmAction(dcAmendmentActions, action, history));
      }
    } else {
      dispatch(setFormDisabled(false));
    }

    browserService.scrollToTop();
  };

const testIsConfirmRequired = (state, action) => {
  let dcAmendment;
  switch (action.type) {
    case DC_AMENDMENT_ACTION_TYPE.TRY_DRAFT_EDIT:
      return !LocAmendUtils.shouldShowDraftEditForm(state.form.draftFlow);

    case DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_WITH_CONFIRMATION_BY_CONFIRMING_BANK:
    case DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_WITHOUT_CONFIRMATION_BY_CONFIRMING_BANK:
      dcAmendment = dcAmendmentAndOrDraftSelector(state);
      return !LocAmendUtils.shouldShowConfirmingBankEndorsementForm(
        dcAmendment
      );

    case DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_BY_AVAILABLE_WITH_BANK:
      dcAmendment = dcAmendmentAndOrDraftSelector(state);
      return !LocAmendUtils.shouldShowAvailableWithBankEndorsementForm(
        dcAmendment
      );

    case DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_BY_ADVISING_BANK:
      dcAmendment = dcAmendmentAndOrDraftSelector(state);
      return !LocAmendUtils.shouldShowAdvisingBankEndorsementForm(dcAmendment);

    default:
      return action.confirmRequired;
  }
};
