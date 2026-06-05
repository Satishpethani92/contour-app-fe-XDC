import { createSlice } from '@reduxjs/toolkit';
import { transactionsAdapter } from './adapters';
import { IDENTIFIER } from './common';
import { fetchRecentDcs } from './thunks';

const slice = createSlice({
  name: IDENTIFIER,
  initialState: {
    recentDcs: transactionsAdapter.getInitialState()
  },
  reducers: {},
  extraReducers: builder => {
    builder.addCase(fetchRecentDcs.fulfilled, (state, { payload }) => {
      transactionsAdapter.setAll(state.recentDcs, payload);
    });
  }
});

const { reducer } = slice;

export default reducer;
