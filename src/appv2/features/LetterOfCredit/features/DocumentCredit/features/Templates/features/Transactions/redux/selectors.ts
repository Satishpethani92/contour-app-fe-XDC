import { createSelector } from '@reduxjs/toolkit';
import { transactionsAdapter } from './adapters';
import { IDENTIFIER, TransactionsSliceState } from './common';

export const stateSelector = (state: TransactionsSliceState) =>
  state[IDENTIFIER];

export const { selectAll } = transactionsAdapter.getSelectors();

export const selectAllTransactions = createSelector(stateSelector, state =>
  selectAll(state.recentDcs)
);
