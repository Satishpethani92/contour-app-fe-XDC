import { createSlice } from '@reduxjs/toolkit';
import { IDENTIFIER, NodeInformationState } from './common';
import { fetchNodeDetails } from './thunk';

const initialState: NodeInformationState = {
  nodeDetails: {
    x500name: '',
    version: ''
  }
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(fetchNodeDetails.fulfilled, (state, { payload }) => {
      state.nodeDetails = payload;
    });
  }
});

const { reducer } = slice;

export default reducer;
