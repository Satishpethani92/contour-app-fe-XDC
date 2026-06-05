import { createSlice } from '@reduxjs/toolkit';

export const APPROVAL_PROCESS_IDENTIFIER = 'apList';

export type ApListState = {
  entities: [];
  isLoading: boolean;
  ApList: [];
  defaultApList: [];
  error: any;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  searchTerm: string;
  unassignedRange: [];
  pendingApListState: [];
};

const apListSlice = createSlice({
  name: APPROVAL_PROCESS_IDENTIFIER,
  initialState: {
    entities: [],
    isLoading: false,
    ApList: [],
    defaultApList: [],
    unassignedRange: [],
    pendingApListState: [],
    error: null,

    currentPage: 1,
    totalPages: 0,
    totalCount: 0,

    searchTerm: ''
  },
  reducers: {
    setApListResponse(state, { payload: { ApList } }) {
      state.ApList = ApList;
    },
    setDefaultApListResponse(state, { payload: { ApList } }) {
      state.defaultApList = ApList;
    },
    setApListIsLoading(state, { payload: isLoading }) {
      state.isLoading = isLoading;
    },
    setApListError(state, { payload: error }) {
      state.error = error;
    },
    setCurrentPage(state, { payload: page }) {
      state.currentPage = page;
    },
    setSearchTerm(state, { payload: searchTerm }) {
      state.searchTerm = searchTerm;
      state.currentPage = 1;
    },
    setUnassignedRange(state, { payload: { unassignedRange } }) {
      state.unassignedRange = unassignedRange;
    },
    setPendingApListResponse(state, { payload: { pendingApListState } }) {
      state.pendingApListState = pendingApListState;
    }
  }
});

export const {
  setApListResponse,
  setApListIsLoading,
  setApListError,
  setCurrentPage,
  setSearchTerm,
  setDefaultApListResponse,
  setUnassignedRange,
  setPendingApListResponse
} = apListSlice.actions;

const APListReducer = apListSlice.reducer;
export default APListReducer;
