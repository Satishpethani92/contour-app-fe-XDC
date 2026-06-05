import { createSlice } from '@reduxjs/toolkit';
import { DashboardState, IDENTIFIER } from './common';

const initialState: DashboardState = {
  breadcrumbs: [],
  dcType: undefined,
  overview: {
    reference: '',
    applicant: '',
    amount: '',
    expiryDate: ''
  },
  latest: null,
  original: null,
  amendments: [],
  presentations: []
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    initialiseBreadcrumbs(state, action) {
      state.breadcrumbs = [action.payload];
    },
    insertFirstLevelBreadcrumb(state, action) {
      state.breadcrumbs.splice(1, 1, action.payload);
    },
    setDashboardDcType(state, action) {
      state.dcType = action.payload;
    },
    setOverview(state, action) {
      state.overview = action.payload;
    },
    setLatest(state, action) {
      state.latest = action.payload;
    },
    setOriginal(state, action) {
      state.original = action.payload;
    },
    setAmendments(state, action) {
      state.amendments = action.payload;
    },
    setPresentations(state, action) {
      state.presentations = action.payload;
    }
  }
});

const { actions, reducer } = slice;

export const {
  initialiseBreadcrumbs,
  setDashboardDcType,
  insertFirstLevelBreadcrumb,
  setOverview,
  setLatest,
  setOriginal,
  setAmendments,
  setPresentations
} = actions;

export default reducer;
