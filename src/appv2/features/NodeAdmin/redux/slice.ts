import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { IDENTIFIER, NodeAdminState, NodeAdminNavs } from './common';

const initialState: NodeAdminState = {
  backToWorkspace: false,
  customDashboardNavs: null
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    disableReturnToWorkspace(state) {
      state.backToWorkspace = false;
    },
    enableReturnToWorkspace(state) {
      state.backToWorkspace = true;
    },
    resetNavs(state) {
      state.customDashboardNavs = null;
    },
    setNavs(state, { payload }: PayloadAction<NodeAdminNavs>) {
      state.customDashboardNavs = payload;
    }
  }
});

const { actions, reducer } = slice;

export const {
  disableReturnToWorkspace,
  enableReturnToWorkspace,
  resetNavs,
  setNavs
} = actions;

export default reducer;
