import { createSlice } from '@reduxjs/toolkit';
import { IDENTIFIER, AccountOverviewState } from './common';
import { fetchLastLoginDate } from './thunk';

const initialState: AccountOverviewState = {
  lastLogggedIn: null
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(
      fetchLastLoginDate.fulfilled,
      (state, { payload: { recordedAt } }) => {
        state.lastLogggedIn = recordedAt;
      }
    );
  }
});

const { reducer } = slice;

export default reducer;
