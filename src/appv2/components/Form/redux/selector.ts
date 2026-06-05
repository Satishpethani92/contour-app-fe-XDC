import { createSelector, Dictionary, EntityId } from '@reduxjs/toolkit';
import { FormFieldMetadata } from '../types';
import {
  IDENTIFIER,
  FormSliceState,
  fieldsAdapter,
  panelsAdapter
} from './slice';

export const stateSelector = (state: FormSliceState) => state[IDENTIFIER];

/* Panels */
export const panelsSelector = panelsAdapter.getSelectors();

export const getPanelsSelector = createSelector(stateSelector, state =>
  state?.panels ? panelsSelector.selectAll(state.panels) : []
);

export const hasPanelsErrorSelector = createSelector(
  getPanelsSelector,
  panels => panels.some(({ errorFields }) => !!errorFields.length)
);

export const hasFieldErrorSelector = (id: EntityId | undefined, name: string) =>
  createSelector(
    stateSelector,
    state =>
      !!(
        id &&
        panelsSelector.selectById(state.panels, id)?.errorFields.includes(name)
      )
  );

/* Fields */
export const fieldsSelector = fieldsAdapter.getSelectors();

export const getFieldsSelector = createSelector(stateSelector, state =>
  fieldsSelector.selectEntities(state.fields)
);

export const getFieldsByIdsSelector = (ids: EntityId[]) =>
  createSelector(stateSelector, state =>
    ids.reduce((fields, id) => {
      fields[id] = fieldsSelector.selectById(state.fields, id);
      return fields;
    }, {} as Dictionary<FormFieldMetadata>)
  );

export const getFieldByIdSelector = (id: EntityId) =>
  createSelector(stateSelector, state =>
    fieldsSelector.selectById(state.fields, id)
  );

export const fieldPanelMappingSelector = createSelector(
  stateSelector,
  state => state?.fieldPanelMapping ?? {}
);
