import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import {
  CurrentApproverState,
  DataWrapper,
  DescriptiveStatus,
  LOCApplicationState,
  LOCState,
  Parties
} from 'src/types';
import {
  IDENTIFIER,
  IncompatibleVersionModalProps,
  LetterOfCreditAmendmentsAction,
  LetterOfCreditOriginalAction,
  LetterOfCreditPresentationsAction,
  LetterOfCreditSavedPresentationAction,
  LetterOfCreditState
} from './common';
import { getLocCancellable, getSavedPresentationDraft } from './thunk';

const initialState: LetterOfCreditState = {
  ready: false,
  cancellable: null,
  version: '',
  entity: {
    cancellationApproved: false,
    descriptiveStatus: DescriptiveStatus.UNKNOWN,
    dpList: [],
    locAmend: [],
    locApp: {} as DataWrapper<LOCApplicationState>,
    locList: [],
    recordedTime: 0,
    totalAmountDrawnState: null,
    uuid: '',
    currentApprovers: {} as CurrentApproverState
  },
  amendments: [],
  presentations: [],
  savedPresentationDraft: null,
  savedPresentationDraftUI: null,
  latestUI: null,
  originalUI: null,
  amendmentsUI: [],
  presentationsUI: [],
  originalLoc: null,
  latestLoc: {} as DataWrapper<LOCState>,
  partiesInLoc: {} as Parties
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    reset: () => initialState,
    setReady(state, action) {
      state.ready = action.payload;
    },
    setVersion(state, action) {
      state.version = action.payload;
    },
    setEntity(state, action) {
      state.entity = action.payload;
    },
    setAmendments(state, { payload }: LetterOfCreditAmendmentsAction) {
      if (payload.raw) {
        state.amendments = payload.raw;
      }
      if (payload.ui) {
        state.amendmentsUI = payload.ui;
      }
    },
    setPresentations(state, { payload }: LetterOfCreditPresentationsAction) {
      if (payload.raw) {
        state.presentations = payload.raw;
      }
      if (payload.ui) {
        state.presentationsUI = payload.ui;
      }
    },
    setOriginalLoc(state, { payload }: LetterOfCreditOriginalAction) {
      if (payload.raw) {
        state.originalLoc = payload.raw;
      }
      if (payload.ui) {
        state.originalUI = payload.ui;
      }
    },
    setLatestLoc(state, { payload }: LetterOfCreditOriginalAction) {
      if (payload.raw) {
        state.latestLoc = payload.raw;
      }
      if (payload.ui) {
        state.latestUI = payload.ui;
      }
    },
    setPartiesInLoc(state, action) {
      state.partiesInLoc = action.payload;
    },
    setModalProps(
      state,
      action: PayloadAction<IncompatibleVersionModalProps | undefined>
    ) {
      state.incompatibleVersionModalProps = action.payload;
    }
  },
  extraReducers(builder) {
    builder.addCase(getLocCancellable.fulfilled, (state, { payload }) => {
      state.cancellable = payload;
    });
    builder.addCase(
      getSavedPresentationDraft.fulfilled,
      (state, { payload }: LetterOfCreditSavedPresentationAction) => {
        if (payload?.raw) {
          state.savedPresentationDraft = payload.raw;
        }
        if (payload?.ui) {
          state.savedPresentationDraftUI = payload.ui;
        }
      }
    );
  }
});

const { actions, reducer } = slice;

export const {
  reset,
  setReady,
  setVersion,
  setEntity,
  setAmendments,
  setPresentations,
  setOriginalLoc,
  setLatestLoc,
  setPartiesInLoc,
  setModalProps
} = actions;

export default reducer;
