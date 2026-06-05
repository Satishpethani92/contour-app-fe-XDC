import { createSelector } from '@reduxjs/toolkit';
import { templatesAdapter } from './adapters';
import { IDENTIFIER, TemplateSliceState } from './common';

export const stateSelector = (state: TemplateSliceState) => state[IDENTIFIER];

export const { selectAll } = templatesAdapter.getSelectors();

export const selectAllTemplateStates = createSelector(stateSelector, state =>
  selectAll(state.templates)
);
