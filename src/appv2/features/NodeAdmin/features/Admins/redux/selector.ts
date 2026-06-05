import { createSelector } from '@reduxjs/toolkit';
import { AdminRequestEventType, GetUsersApiParams } from 'src/types';
import {
  paginatedAdminsSelectors,
  adminRolesSelectors,
  adminDraftsSelectors
} from './adaptors';
import { AdminsSliceState, IDENTIFIER } from './common';

export const stateSelector = (state: AdminsSliceState) => state[IDENTIFIER];

export const heroSelector = createSelector(stateSelector, state => state.hero);

export const adminsSelector = createSelector(
  stateSelector,
  paginatedAdminsSelectors.selectAllUi
);

export const adminSelector = (id: string) =>
  createSelector(stateSelector, state =>
    paginatedAdminsSelectors.selectByIdUi(state, id)
  );

export const adminRawSelector = (id: string) =>
  createSelector(stateSelector, state =>
    paginatedAdminsSelectors.selectByIdRaw(state, id)
  );

export const adminsPaginationSelector = createSelector(
  stateSelector,
  paginatedAdminsSelectors.selectMeta
);

export const adminsParamsSelector = createSelector(stateSelector, state =>
  paginatedAdminsSelectors.selectParams<GetUsersApiParams>(state)
);

export const adminRolesStateSelector = createSelector(
  stateSelector,
  state => state.roles
);

export const adminRolesIsEmptySelector = createSelector(
  adminRolesStateSelector,
  state => adminRolesSelectors.selectTotal(state) === 0
);

export const adminRoleEntitiesSelector = createSelector(
  adminRolesStateSelector,
  state => adminRolesSelectors.selectEntities(state)
);

export const adminRolesSelector = createSelector(
  adminRolesStateSelector,
  adminRolesSelectors.selectAll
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
  state => state.requests.received.ui
);

export const receivedRequestsRawSelector = createSelector(
  stateSelector,
  state => state.requests.received.raw
);

export const sentRequestsSelector = createSelector(
  stateSelector,
  state => state.requests.sent.ui
);

export const sentRequestsRawSelector = createSelector(
  stateSelector,
  state => state.requests.sent.raw
);

export const requestsRawSelector = createSelector(
  receivedRequestsRawSelector,
  sentRequestsRawSelector,
  (received, sent) => [...received, ...sent]
);
