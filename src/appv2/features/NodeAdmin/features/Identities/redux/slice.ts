import { createSlice } from '@reduxjs/toolkit';
import { nodeIdentitiesAdapter } from './adapter';
import { IDENTIFIER, NodeIdentitiesState } from './common';
import { fetchNodeIdentities, getNodeIdentityDetails } from './thunk';

const initialState: NodeIdentitiesState = {
  nodeIdentities: nodeIdentitiesAdapter.getInitialState()
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(getNodeIdentityDetails.pending, state => {
        state.identityEvents = null;
        state.identityUsers = null;
      })
      .addCase(
        getNodeIdentityDetails.fulfilled,
        (state, { payload: { identity, users, events } }) => {
          state.identityEvents = events;
          state.identityUsers = users;
          state.nodeIdentities = nodeIdentitiesAdapter.setOne(
            state.nodeIdentities,
            identity
          );
        }
      );

    nodeIdentitiesAdapter.getReducersBuilder(
      builder,
      fetchNodeIdentities,
      'nodeIdentities'
    );
  }
});

const { reducer, actions } = slice;

export { actions };

export default reducer;
