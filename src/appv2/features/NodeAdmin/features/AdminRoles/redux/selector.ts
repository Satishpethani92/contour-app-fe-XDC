import { createSelector } from '@reduxjs/toolkit';
import { AdminRolesSliceState, IDENTIFIER } from './common';
import { adminDraftsSelectors, rolesSelectors } from './adapter';
import { AdminRequestEventType } from 'src/types';

export const stateSelector = (state: AdminRolesSliceState) => state[IDENTIFIER];

export const rolesUISelector = createSelector(stateSelector, state =>
  rolesSelectors.selectAllUi(state)
);

export const roleSelector = (id: string) =>
  createSelector(stateSelector, state =>
    rolesSelectors.selectByIdUi(state, id)
  );

export const roleRawSelector = (id: string) =>
  createSelector(stateSelector, state =>
    rolesSelectors.selectByIdRaw(state, id)
  );

export const rolesParamsSelector = createSelector(stateSelector, state =>
  rolesSelectors.selectParams<{ name: string }>(state)
);

export const rolesMetaSelector = createSelector(stateSelector, state =>
  rolesSelectors.selectMeta(state)
);

export const adminDraftsStateSelector = createSelector(
  stateSelector,
  state => state.drafts
);

export const adminDraftsSelector = (id: string) =>
  createSelector(adminDraftsStateSelector, state =>
    adminDraftsSelectors
      .selectAll(state)
      .filter(({ ui }) => ui.originalId === id)
      .map(({ ui }) => ui)
  );

export const adminDraftSelector = (id: string, type: AdminRequestEventType) =>
  createSelector(adminDraftsSelector(id), entities =>
    entities.find(ui => ui.originalId === id && ui.event.state === type)
  );

export const receivedRequestsSelector = createSelector(
  stateSelector,
  state => state.requests.received
);

export const sentRequestsSelector = createSelector(
  stateSelector,
  state => state.requests.sent
);

export const requestsSelector = createSelector(
  stateSelector,
  state => state.requests.all
);
