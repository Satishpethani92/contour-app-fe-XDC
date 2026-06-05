import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  DataWrapper,
  DemandPresentationState,
  LOCState,
  DemandPresentationDraftArgs,
  DraftComment,
  BackendApiException,
  Nullable
} from 'src/types';
import { objectKeys } from 'src/appv2/utils/object';
import {
  IDENTIFIER,
  DemandPresentationFormState,
  DemandPresentationParticipantDetailsUI,
  DemandPresentationInfoUI,
  DemandPresentationPartyChainInfo,
  DemandPresentationPartyInfo,
  DemandPresentationDocumentUI
} from './common';
import { DemandPresentationFormData } from '../core';

const initialState: DemandPresentationFormState = {
  entity: {} as DataWrapper<
    DemandPresentationState,
    object,
    DemandPresentationDraftArgs
  >,
  locEntity: {} as DataWrapper<LOCState>,
  dpInfo: {
    isDraft: true,
    isCurrentHolder: false,
    beneficiaryDisplayName: '',
    myRoles: {
      beneficiary: true
    },
    flowState: {
      accepted: false,
      returnedToBeneficiary: false,
      underReview: false,
      released: false
    }
  },
  partyChain: {},
  formComment: {
    comments: [],
    draft: null
  },
  formActivityLogs: [],
  formData: {},
  formDataOriginal: {},
  dpParticipantDetails: {
    reference: '',
    advisingBankIdentity: '',
    applicantIdentity: '',
    availableWithBankIdentity: '',
    beneficiaryIdentity: '',
    confirmingBankIdentity: '',
    issuerIdentity: '',
    applicant: '',
    applicantAddress: '',
    beneficiary: '',
    beneficiaryAddress: '',
    issuer: '',
    issuerRef: '',
    issuerAddress: '',
    confirmingBank: '',
    confirmingBankRef: '',
    confirmingBankAddress: '',
    availableWithBank: '',
    availableWithBankRef: '',
    availableWithBankAddress: '',
    advisingBank: '',
    advisingBankRef: '',
    advisingBankAddress: ''
  },
  documents: [],
  bwcInvoices: []
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    setAlert(
      state,
      { payload }: PayloadAction<DemandPresentationFormState['formAlert']>
    ) {
      state.formAlert = payload;
    },
    setUserAction(
      state,
      { payload }: PayloadAction<DemandPresentationFormState['userAction']>
    ) {
      state.userAction = payload;
    },
    initializeComments(state, { payload }: PayloadAction<DraftComment[]>) {
      state.formComment.comments = payload;
      state.formComment.draft = null;
    },
    setCommentDraft(state, { payload }: PayloadAction<DraftComment>) {
      state.formComment.draft = payload;
    },
    removeCommentDraft(state) {
      state.formComment.draft = null;
    },
    setEntity(state, action) {
      state.entity = action.payload;
    },
    setLocEntity(state, action) {
      state.locEntity = action.payload;
    },
    setDPInfo(state, action: PayloadAction<DemandPresentationInfoUI>) {
      state.dpInfo = action.payload;
    },
    setPartyChainInfo(
      state,
      { payload }: PayloadAction<DemandPresentationPartyChainInfo>
    ) {
      state.partyChain = payload;
    },
    setNextPartyInChain(
      state,
      { payload }: PayloadAction<DemandPresentationPartyInfo>
    ) {
      state.partyChain.nextParty = payload;
    },
    initializeFormData(
      state,
      { payload }: PayloadAction<DemandPresentationFormData>
    ) {
      state.formData = payload;
      state.formDataOriginal = payload;
    },
    setFormData(state, { payload }: PayloadAction<DemandPresentationFormData>) {
      state.formData = payload;
    },
    resetFormData(state) {
      state.formData = state.formDataOriginal;
    },
    setDPParticipantDetails(state, action) {
      state.dpParticipantDetails = action.payload;
    },
    mergeDPParticipantDetails(
      state,
      {
        payload
      }: PayloadAction<Partial<DemandPresentationParticipantDetailsUI>>
    ) {
      state.dpParticipantDetails &&
        objectKeys(payload).forEach(key => {
          state.dpParticipantDetails[key] =
            state.dpParticipantDetails[key] || payload[key] || '';
        });
    },
    setDocuments(state, action) {
      state.documents = action.payload;
    },
    didChangeFormData(state, { payload }: PayloadAction<boolean>) {
      state.formDataDidChange = payload;
    },
    hideConfirmationModal(state) {
      state.confirmationModal = false;
    },
    showConfirmationModal(state) {
      state.confirmationModal = true;
    },
    setFormActivityLogs(state, action) {
      state.formActivityLogs = action.payload;
    },
    setBWCInvoices(
      state,
      { payload }: PayloadAction<DemandPresentationDocumentUI[]>
    ) {
      state.bwcInvoices = payload;
    },
    setServiceError(
      state,
      { payload }: PayloadAction<Nullable<BackendApiException>>
    ) {
      state.serviceError = payload;
    }
  }
});

const { actions, reducer } = slice;

export const {
  initializeComments,
  setAlert,
  setUserAction,
  setCommentDraft,
  removeCommentDraft,
  didChangeFormData,
  hideConfirmationModal,
  showConfirmationModal,
  setEntity,
  setLocEntity,
  initializeFormData,
  setFormData,
  resetFormData,
  setDPParticipantDetails,
  mergeDPParticipantDetails,
  setDPInfo,
  setDocuments,
  setPartyChainInfo,
  setNextPartyInChain,
  setFormActivityLogs,
  setBWCInvoices,
  setServiceError
} = actions;

export default reducer;
