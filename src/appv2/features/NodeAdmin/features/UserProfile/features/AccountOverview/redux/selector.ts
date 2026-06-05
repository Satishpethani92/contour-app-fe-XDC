import { createSelector } from '@reduxjs/toolkit';
import { IDENTIFIER, AccountOverviewSliceState } from './common';

export const stateSelector = (state: AccountOverviewSliceState) =>
  state[IDENTIFIER];

export const lastLoggedInSelector = createSelector(
  stateSelector,
  state => state.lastLogggedIn
);
