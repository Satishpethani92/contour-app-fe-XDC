import { createSlice } from '@reduxjs/toolkit';
import { arrayMergeAndUniqueBy } from 'src/appv2/utils/array';

export const DC_LIST_IDENTIFIER = 'dcList';

export type DcListState = {
  entities: [];
  isLoading: boolean;
  list: [];
  allDcList: [];
  error: any;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  searchTerm: string;
};

const dcListSlice = createSlice({
  name: DC_LIST_IDENTIFIER,
  initialState: {
    entities: [],
    isLoading: false,
    list: [],
    allDcList: [],
    error: null,
    currentPage: 1,
    totalPages: 0,
    totalCount: 0,

    searchTerm: ''
  },
  reducers: {
    setDcListResponse(
      state,
      { payload: { uicontent, content, totalPages, totalElements } }
    ) {
      state.entities = arrayMergeAndUniqueBy(state.entities, content, 'uuid');
      state.list = uicontent;
      state.totalPages = totalPages;
      state.totalCount = totalElements;
    },
    setDcListAllResponse(
      state,
      { payload: { uicontent, content, totalPages, totalElements } }
    ) {
      state.entities = arrayMergeAndUniqueBy(state.entities, content, 'uuid');
      state.allDcList = uicontent;
      state.totalPages = totalPages;
      state.totalCount = totalElements;
    },
    updateContent(state, { payload: { uicontent, content } }) {
      state.entities = arrayMergeAndUniqueBy(state.entities, content, 'uuid');
      state.list = arrayMergeAndUniqueBy(state.list, uicontent, 'uuid');
    },
    setDcListIsLoading(state, { payload: isLoading }) {
      state.isLoading = isLoading;
    },
    setDcListError(state, { payload: error }) {
      state.error = error;
    },
    setCurrentPage(state, { payload: page }) {
      state.currentPage = page;
    },
    setSearchTerm(state, { payload: searchTerm }) {
      state.searchTerm = searchTerm;
      state.currentPage = 1;
    }
  }
});

export const {
  setDcListResponse,
  setDcListAllResponse,
  updateContent,
  setDcListIsLoading,
  setDcListError,
  setCurrentPage,
  setSearchTerm
} = dcListSlice.actions;

const dcListReducer = dcListSlice.reducer;
export default dcListReducer;
