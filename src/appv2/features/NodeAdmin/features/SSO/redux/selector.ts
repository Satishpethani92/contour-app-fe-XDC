import { createSelector } from '@reduxjs/toolkit';
import { objectValues } from 'src/appv2/utils/object';
import enabledStates from 'src/appv2/utils/status/enabledStates';
import { IDENTIFIER, SSOSliceState } from './common';

export const stateSelector = (state: SSOSliceState) => state[IDENTIFIER];

export const samlSelector = createSelector(stateSelector, state => state.saml);

export const metadataSelector = createSelector(
  stateSelector,
  state => state.metadata
);

export const requestingSelector = createSelector(
  stateSelector,
  state => state.request
);

export const isSAMLEnabledSelector = createSelector(samlSelector, saml =>
  enabledStates(values => (saml?.enabled ? values.enabled : values.disabled))
);

export const requestorSelector = createSelector(
  samlSelector,
  saml => saml?.createdBy
);

export const samlInformationSelector = createSelector(
  samlSelector,
  saml => saml?.proposed || saml?.existing
);

export const hasMetadataSelector = createSelector(
  metadataSelector,
  metadata => !!metadata && objectValues(metadata).some(data => data)
);
