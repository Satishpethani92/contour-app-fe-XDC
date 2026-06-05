import { createSelector } from '@reduxjs/toolkit';
import { nodeIdentitiesSelectors } from './adapter';
import { NodeIdentitiesSliceState, IDENTIFIER } from './common';

export const identitiesStateSelector = (state: NodeIdentitiesSliceState) =>
  state[IDENTIFIER];

export const nodeIdentitiesUISelector = createSelector(
  identitiesStateSelector,
  state => nodeIdentitiesSelectors.selectAllUi(state)
);

export const nodeIdentityUISelector = (id: string) =>
  createSelector(identitiesStateSelector, state =>
    nodeIdentitiesSelectors.selectByIdUi(state, id)
  );

export const nodeIdentityRawSelector = (id: string) =>
  createSelector(identitiesStateSelector, state =>
    nodeIdentitiesSelectors.selectByIdRaw(state, id)
  );

export const nodeIdentitiesMetaSelector = createSelector(
  identitiesStateSelector,
  state => nodeIdentitiesSelectors.selectMeta(state)
);

export const nodeIdentityUsersSelector = createSelector(
  identitiesStateSelector,
  state => state.identityUsers ?? []
);

export const nodeIdentityEventsSelector = createSelector(
  identitiesStateSelector,
  state => state.identityEvents ?? []
);
