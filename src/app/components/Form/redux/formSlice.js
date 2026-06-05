import { createSlice } from '@reduxjs/toolkit';

import { DC_AMENDMENT_ACTION_TYPE } from '../../../constant/DCAmendment';
import { dcAmendmentAndOrDraftSelector } from '../../../features/DCAmendment/Detail/redux/selector';
import { browserService, loadingService, httpService } from '../../../services';
import LocAmendUtils from '../../../utils/dcAmendment/LocAmendUtils';

const initialState = {
  current: {},
  previous: {},
  comment: '',
  isDisabled: false,
  isSubmitting: false,
  submissionError: null,
  isFormValid: true,
  formErrors: {},
  actionToBeConfirmed: null,
  draftId: null,
  draftFlow: null,
  draftComments: []
};

const formSlice = createSlice({
  name: 'form',
  initialState,
  reducers: {
    updateField(state, { payload: { fieldSetName, fieldName, value } }) {
      if (state.current[fieldSetName] === undefined) {
        state.current[fieldSetName] = {};
      }
      state.current[fieldSetName][fieldName] = value;
    },
    // not encouraged to replace the whole form because all fields will be re-rendered.
    updateForm(state, { payload: current }) {
      state.current = current;
    },
    setComment(state, { payload: { value } }) {
      state.comment = value;
    },
    setPreviousForm(state, { payload: previous }) {
      state.previous = previous;
    },
    copyPreviousToCurrentForm(
      state,
      { payload: { revertComment = true } = {} }
    ) {
      state.current = state.previous;
      state.isFormValid = true;
      state.formErrors = {};
      if (revertComment) {
        state.comment = '';
      }
    },
    setFormDisabled(state, { payload: isDisabled }) {
      state.isDisabled = isDisabled;
    },
    setFormIsSubmitting(state, { payload: isSubmitting }) {
      state.isSubmitting = isSubmitting;
    },
    setFormSubmissionError(
      state,
      { payload: error = 'Oops! Something went wrong. Please try again later.' }
    ) {
      state.submissionError = error;
    },
    setValidationResult(state, { payload: { errors, isValid } }) {
      state.isFormValid = isValid;
      state.formErrors = errors;
    },
    setActionToBeConfirmed(state, { payload: action }) {
      state.actionToBeConfirmed = action;
    },
    setDraft(
      state,
      { payload: { id, draftFlow, comments = [], nextBusinessAction } }
    ) {
      state.draftId = id;
      state.draftFlow = draftFlow;
      state.draftComments = comments;
      state.nextBusinessAction = nextBusinessAction;
    },
    resetForm() {
      return initialState;
    }
  }
});

export const {
  updateField,
  updateForm,
  setComment,
  setPreviousForm,
  copyPreviousToCurrentForm,
  setFormDisabled,
  setFormIsSubmitting,
  setFormSubmissionError,
  setValidationResult,
  setActionToBeConfirmed,
  setDraft,
  resetForm
} = formSlice.actions;

export const uploadAttachment = file => async dispatch => {
  return await httpService.uploadAttachment(file);
};

export const downloadAttachment = file => async dispatch => {
  const data = await httpService.downloadAttachment(file.hash);

  // for IE to download files
  if (window.navigator && window.navigator.msSaveOrOpenBlob) {
    window.navigator.msSaveOrOpenBlob(data, file.name);
    return;
  }

  const url = window.URL.createObjectURL(new Blob([data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', file.name);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export const confirmAction =
  (actionMap, { type }, history, argsBuilder) =>
  async (dispatch, getState) => {
    await dispatch(setFormIsSubmitting(true));
    dispatch(setFormSubmissionError(null));

    const { fn, redirectTo, tryRedirectTo } = actionMap[type];
    if (fn) {
      try {
        loadingService.show();
        await dispatch(fn(argsBuilder));
        loadingService.hide();
        if (redirectTo) {
          history.push(redirectTo);
        } else if (tryRedirectTo && canRedirect(type, getState())) {
          history.push(tryRedirectTo);
        }
      } catch (e) {
        dispatch(setFormSubmissionError(e.message));
        browserService.scrollToTop();
        loadingService.hide();
      }
      dispatch(setActionToBeConfirmed(null));
      dispatch(setFormIsSubmitting(false));
      dispatch(setFormDisabled(false));
    } else {
      console.error(`action ${type} does not exists!`);
    }
  };

export const backFromConfirm = () => async dispatch => {
  dispatch(setActionToBeConfirmed(null));
  dispatch(setFormDisabled(false));
  browserService.scrollToTop();
};

const canRedirect = (type, state) => {
  switch (type) {
    case DC_AMENDMENT_ACTION_TYPE.TRY_DRAFT_EDIT:
      return !LocAmendUtils.shouldShowDraftEditForm(state.form.draftFlow);
    case DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_WITH_CONFIRMATION_BY_CONFIRMING_BANK:
    case DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_WITHOUT_CONFIRMATION_BY_CONFIRMING_BANK:
      return !LocAmendUtils.shouldShowConfirmingBankEndorsementForm(
        dcAmendmentAndOrDraftSelector(state)
      );
    case DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_BY_AVAILABLE_WITH_BANK:
      return !LocAmendUtils.shouldShowAvailableWithBankEndorsementForm(
        dcAmendmentAndOrDraftSelector(state)
      );
    case DC_AMENDMENT_ACTION_TYPE.TRY_ADVISE_BY_ADVISING_BANK:
      return !LocAmendUtils.shouldShowAdvisingBankEndorsementForm(
        dcAmendmentAndOrDraftSelector(state)
      );
    default:
      return false;
  }
};

const formReducer = formSlice.reducer;
export default formReducer;
