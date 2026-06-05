import { createSlice } from '@reduxjs/toolkit';
import { userAccess } from 'src/appv2/features/NodeAdmin/utils/access';
import { IDENTIFIER, MfaState } from './common';
import { fetchMfaSetUserAccess } from './thunk';

const initialState: MfaState = {
  status: null,
  access: null
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(
      fetchMfaSetUserAccess.fulfilled,
      (state, { payload: { status } }) => {
        state.status = status;
        state.access = userAccess(status.proposed, status.createdBy);
      }
    );
  }
});

const { reducer } = slice;

export default reducer;
