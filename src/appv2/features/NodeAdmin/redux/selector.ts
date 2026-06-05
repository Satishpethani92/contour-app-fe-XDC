import { createSelector } from '@reduxjs/toolkit';
import { NodeAdminSliceState, IDENTIFIER } from './common';

export const stateSelector = (state: NodeAdminSliceState) => state[IDENTIFIER];

export const dashboardNavsSelector = createSelector(
  stateSelector,
  state => state.customDashboardNavs
);

export const backToWorkspaceEnabledSelector = createSelector(
  stateSelector,
  state => state.backToWorkspace
);
