import { createSlice, isAnyOf } from '@reduxjs/toolkit';
import { formToParties } from '../api/transformFormParty';
import { initialiseCreateForm } from '../features/DocumentCreditCreate/redux';
import {
  initialiseAmendForm,
  initialiseAmendFormDefault,
  resetFormData as resetFormDataAmend
} from '../features/DocumentCreditAmend/redux';
import {
  initialiseAmendViewForm,
  initialiseAmendViewFormDefault,
  resetFormFlow as resetFormFlowAmendView,
  resetFormData as resetFormDataAmendView,
  loadAmendViewFormDraftComments,
  loadActivityLogsForAmendViewForm
} from '../features/DocumentCreditAmendView/redux';
import {
  initialiseLatestForm,
  loadActivityLogsForLatestDCForm,
  resetFormFlow as resetFormFlowLatest,
  loadLatestFormDraftComments,
  loadCancelFormDraftComments,
  loadCancelFlow
} from '../features/DocumentCreditLatest/redux';
import {
  initialiseViewForm,
  resetFormFlow as resetFormFlowView,
  resetFormData as resetFormDataView,
  loadViewFormDraftComments,
  loadActivityLogsForDCView,
  initialiseViewFormDefault
} from '../features/DocumentCreditView/redux';
import {
  DocumentCreditState,
  FormdataAction,
  IDENTIFIER,
  FormstateAction,
  FormcommentDraftAction,
  FlowdataAction,
  FormdataKeyAction,
  FormCompatibleFeaturesAction,
  FormTypeAction,
  BnoVersionAction
} from './common';
import { determineFormVersion, initialiseFromLoc } from './thunk';
import { DcFlowType } from 'src/types';

const initialState: DocumentCreditState = {
  version: null,
  bnoVersions: null,
  stateUI: null,
  flowdata: {
    flow: null,
    flowPrev: null,
    flowDraft: null,
    flowCancel: null,
    flowCancelDraft: null,
    hasDraft: false,
    coDraft: false,
    returned: false,
    returnReason: null,
    respondParty: null,
    createParty: null,
    createParties: null,
    pending: null,
    partyReturned: false,
    partyReturnReason: null,
    confirmation: false
  },
  formdata: {},
  formdataDefault: null,
  formdataSnapshot: null,
  formstate: {
    valid: true,
    tracked: false,
    touched: null,
    hideLengthRestriction: false
  },
  formparties: {
    applicant: null,
    beneficiary: null,
    issuingBank: null,
    advisingBank: null,
    availableWithBank: null,
    confirmingBank: null,
    prevConfirmingBank: null,
    acceptanceDraweeBank: null,
    negotiationDraweeBank: null,
    mixedPaymentDraweeBank: null
  },
  formcomment: {
    draft: null,
    draftComments: [],
    draftCommentsCancel: []
  },
  formactivityLogs: [],
  options: {
    applicantOptions: [],
    beneficiaryOptions: [],
    issuingBankOptions: [],
    advisingBankOptions: [],
    availableWithBankOptions: [],
    confirmingBankOptions: [],
    draweeBankOptions: [],
    confirmationOptions: [],
    availabilityOptions: [],
    applicableRulesOptions: [],
    partialShipmentOptions: [],
    transhipmentOptions: [],
    transportDocumentOptions: []
  },
  templatedata: null,
  formCompatibleFeatures: [],
  formType: DcFlowType.E2E
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    updateFlowdata(state, { payload }: FlowdataAction) {
      state.flowdata = { ...state.flowdata, ...payload };
    },
    updateFormdata(state, { payload }: FormdataAction) {
      state.formdata = { ...state.formdata, ...payload };
      state.formparties = formToParties(state.formdata, state.options);
    },
    removeFormdata(state, { payload }: FormdataKeyAction) {
      state.formdata = payload.reduce(
        (formdata, key) => {
          delete formdata[key];
          return formdata;
        },
        { ...state.formdata }
      );
      state.formparties = formToParties(state.formdata, state.options);
    },
    updateFormstate(state, { payload }: FormstateAction) {
      state.formstate = { ...state.formstate, ...payload };
    },
    setFormDraftComment(state, { payload }: FormcommentDraftAction) {
      state.formcomment.draft = payload;
    },
    setFormCompatibleFeatures(
      state,
      { payload }: FormCompatibleFeaturesAction
    ) {
      state.formCompatibleFeatures = payload;
    },
    setFormType(state, { payload }: FormTypeAction) {
      state.formType = payload;
    },
    setBnoVersions(state, { payload }: BnoVersionAction) {
      state.bnoVersions = payload;
    }
  },
  extraReducers: builder => {
    builder
      .addCase(loadCancelFormDraftComments.fulfilled, (state, { payload }) => {
        state.formcomment.draftCommentsCancel = payload;
      })
      .addMatcher(
        isAnyOf(initialiseFromLoc.fulfilled, determineFormVersion.fulfilled),
        (state, { payload }) => {
          if (payload.version) {
            state.version = payload.version;
          }
          if (payload.options) {
            state.options = payload.options;
          }
          if (payload.bnoVersions) {
            state.bnoVersions = payload.bnoVersions;
          }
        }
      )
      .addMatcher(
        isAnyOf(
          resetFormDataView.fulfilled,
          resetFormDataAmend.fulfilled,
          resetFormDataAmendView.fulfilled
        ),
        (state, { payload }) => {
          if (payload) {
            state.formdata = payload;
            state.formparties = formToParties(payload, state.options);
          }
          if (payload?.formType) state.formType = payload.formType;
          state.formcomment.draft = null;
        }
      )
      .addMatcher(
        isAnyOf(
          resetFormFlowView.fulfilled,
          resetFormFlowLatest.fulfilled,
          resetFormFlowAmendView.fulfilled,
          loadCancelFlow.fulfilled
        ),
        (state, { payload }) => {
          state.flowdata = { ...state.flowdata, ...payload };
        }
      )
      .addMatcher(
        isAnyOf(
          initialiseViewFormDefault.fulfilled,
          initialiseAmendViewFormDefault.fulfilled,
          initialiseAmendFormDefault.fulfilled
        ),
        (state, { payload }) => {
          state.formdataDefault = payload;
        }
      )
      .addMatcher(
        isAnyOf(
          initialiseCreateForm.fulfilled,
          initialiseViewForm.fulfilled,
          initialiseLatestForm.fulfilled,
          initialiseAmendForm.fulfilled,
          initialiseAmendViewForm.fulfilled
        ),
        (state, { payload }) => {
          if (payload.stateUI) {
            state.stateUI = payload.stateUI;
          }
          if (payload.formdata) {
            state.formdata = payload.formdata;
            state.formdataSnapshot = payload.formdata;
            state.formparties = formToParties(
              payload.formdata,
              payload.options ?? state.options
            );
          }
          if (payload.flowdata) {
            state.flowdata = payload.flowdata;
          }
          if (payload.templatedata) {
            state.templatedata = payload.templatedata;
          }
          if (payload.options) {
            state.options = payload.options;
          }
          if (payload.formType) {
            state.formType = payload.formType;
          }
        }
      )
      .addMatcher(
        isAnyOf(
          loadViewFormDraftComments.fulfilled,
          loadLatestFormDraftComments.fulfilled,
          loadAmendViewFormDraftComments.fulfilled
        ),
        (state, { payload }) => {
          state.formcomment.draftComments = payload;
        }
      )
      .addMatcher(
        isAnyOf(
          loadActivityLogsForDCView.fulfilled,
          loadActivityLogsForLatestDCForm.fulfilled,
          loadActivityLogsForAmendViewForm.fulfilled
        ),
        (state, { payload }) => {
          if (payload) {
            state.formactivityLogs = payload;
          }
        }
      );
  }
});

const { reducer, actions } = slice;

export const {
  updateFlowdata,
  updateFormdata,
  removeFormdata,
  updateFormstate,
  setFormDraftComment,
  setFormCompatibleFeatures,
  setFormType,
  setBnoVersions
} = actions;

export default reducer;
