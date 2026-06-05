import { createSelector } from '@reduxjs/toolkit';
import { IDENTIFIER, NodeInformationSliceState } from './common';

export const stateSelector = (state: NodeInformationSliceState) =>
  state[IDENTIFIER];

export const nodeDetailsSelector = createSelector(
  stateSelector,
  state => state.nodeDetails
);
