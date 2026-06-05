import { createSlice } from '@reduxjs/toolkit';
import { get } from 'lodash';

import {
  confirmAction,
  copyPreviousToCurrentForm,
  resetForm,
  setActionToBeConfirmed,
  setDraft,
  setFormDisabled,
  setPreviousForm,
  setValidationResult,
  updateForm
} from '../../../../components/Form/redux/formSlice';
import { BOLPipe } from '../../../../pipes';
import { baseURL, browserService, httpService } from '../../../../services';
import { boleroActionMap } from './boleroAction';
import { draftStatusByAction } from 'src/appv2/utils/api/draft';

const FORM_TOP = 'root';

const initialState = {
  isInitializing: true,
  initializationError: null,
  boleroDetail: {},
  myRID: null,
  history: [],
  locApp: null,
  formStatus: null
};

const boleroSlice = createSlice({
  name: 'bolero',
  initialState,
  reducers: {
    resetBoleroState() {
      return initialState;
    },
    initializeBoleroSuccess(
      state,
      { payload: { history, myRID, boleroDetail, locApp } }
    ) {
      state.isInitializing = false;
      state.myRID = myRID && myRID.toLowerCase();
      state.boleroDetail = boleroDetail;
      state.history = history;
      state.locApp = locApp;
    },
    initializeBoleroFailure(state, { payload: initializationError }) {
      state.isInitializing = false;
      state.initializationError = initializationError;
    },
    setBoleroFormStatus(state, { payload: formStatus }) {
      state.formStatus = formStatus;
    }
  }
});

export const {
  resetBoleroState,
  initializeBoleroSuccess,
  initializeBoleroFailure,
  setBoleroFormStatus
} = boleroSlice.actions;

export const initializeBoleroDetailView =
  ({ documentOriginRID, generalID }, bolLinearId) =>
  async dispatch => {
    dispatch(resetBoleroState());
    dispatch(resetForm());

    try {
      let boleroDetail, boleroProps, bol;
      const myRID = await httpService.getBoleroRID(
        sessionStorage.getItem('identity')
      );

      if (documentOriginRID && generalID) {
        boleroDetail = await httpService.getBoleroById(
          documentOriginRID,
          generalID
        );
      }
      if (bolLinearId) {
        bol = await httpService.getBolWithDraftById(bolLinearId);
        boleroProps = get(bol, '_data.boleroProps');
      }
      if (!(boleroDetail || boleroProps)) {
        dispatch(initializeBoleroFailure(new Error('Record not found')));
        return;
      }

      let attachments, formData, formDataWithDraft;
      const draft = get(bol, 'drafts[0]');
      if (boleroProps) {
        attachments = get(bol, '_data.attachments');
        formData = BOLPipe.mapBoleroPropsToBoleroFormData(
          boleroProps,
          attachments,
          { bol }
        );

        if (draft) {
          formDataWithDraft = BOLPipe.mapBoleroPropsToBoleroFormData(
            boleroProps,
            attachments,
            { draftAction: draft.action }
          );
        } else {
          dispatch(
            setBoleroFormStatus(
              BOLPipe.getBblStatusFromBoleroProps(
                boleroProps.switchedToPaper,
                boleroProps.surrendered
              )
            )
          );
        }
      } else if (boleroDetail) {
        const attachmentResponse = await httpService.getBolBBLAttachment(
          documentOriginRID,
          generalID
        );
        attachments = [
          {
            name: boleroDetail.attachmentName || 'Bolero document',
            binaryData: await attachmentResponse,
            fileUrl: `${baseURL}/bol/bolero/bbl/attachment?docIdRID=${documentOriginRID}&docIdGeneralId=${generalID}`
          }
        ];
        formData = BOLPipe.mapBoleroDetailToBoleroFormData(
          boleroDetail,
          attachments,
          { bol }
        );
        if (draft) {
          formDataWithDraft = BOLPipe.mapBoleroDetailToBoleroFormData(
            boleroDetail,
            attachments,
            { draftAction: draft.action }
          );
        } else {
          dispatch(
            setBoleroFormStatus(
              BOLPipe.getBblStatusFromBoleroDetail(
                boleroDetail.lastKnownBblStatus,
                boleroDetail.lastKnownBblSubstatus
              )
            )
          );
        }
      }

      if (formDataWithDraft) {
        dispatch(updateForm(formDataWithDraft));
      } else {
        dispatch(updateForm(formData));
      }
      dispatch(setPreviousForm(formData));

      if (draft) {
        dispatch(
          setBoleroFormStatus(draftStatusByAction(draft.action.validatedBy))
        );
        dispatch(
          setDraft({
            draftId: draft.action.id,
            draftFlow: draft.action.flow
          })
        );
      }

      let history = [],
        locApp;
      if (get(bol, '_data.linearId.id')) {
        history = await httpService.getBolHistory(bol._data.linearId.id);
        history
          .sort((pre, next) => pre.recordedDate - next.recordedDate)
          .reverse();
      }
      if (get(bol, '_data.appLinId.id')) {
        try {
          locApp = await httpService.getLcApp(bol._data.appLinId.id);
        } catch (e) {
          // nominated bank outside LC cannot access locApp
          // create a dummy locApp instead
          locApp = {};
        }
      }

      dispatch(
        initializeBoleroSuccess({
          myRID: myRID,
          boleroDetail,
          attachments,
          history,
          locApp
        })
      );
    } catch (e) {
      console.error(e);
      dispatch(initializeBoleroFailure(e));
    }
  };

export const dispatchBoleroFormAction =
  (action, status, formData, metaData, validationFn, history) =>
  async dispatch => {
    dispatch(setFormDisabled(true));

    if (action.revertToPreviousInput) {
      dispatch(copyPreviousToCurrentForm());
    }

    let isValid = true;
    if (action.validate && typeof validationFn === 'function') {
      const result = validationFn(metaData, status, formData);
      isValid = result.isValid;

      dispatch(setValidationResult(result));
    }

    if (isValid) {
      if (action.confirmRequired) {
        dispatch(setActionToBeConfirmed(action));
      } else {
        await dispatch(confirmAction(boleroActionMap, action, history));
      }
    } else {
      dispatch(setFormDisabled(false));
    }

    browserService.scrollToElementId(FORM_TOP);
  };

const boleroReducer = boleroSlice.reducer;
export default boleroReducer;
