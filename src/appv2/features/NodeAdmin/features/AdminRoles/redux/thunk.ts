import { createAsyncThunk } from '@reduxjs/toolkit';
import { UserRoleInfo, UserRoleInfoDraft } from 'src/types';
import {
  getAdminRoles,
  getAdminUsersByRole,
  getAdminRole,
  getAdminRoleRequestsReceived,
  getAdminRoleRequestsSent,
  editAdminRole,
  approveEditAdminRole,
  rejectEditAdminRole
} from 'src/appv2/services';
import { createAsyncPaginationThunk } from 'src/store/utils/pagination';
import { entityUpdate } from 'src/store/utils/entities';
import { promiseSettledResult } from 'src/appv2/utils/promise';
import {
  draftToDraftUIState,
  requestToRequestUIState,
  roleUsers,
  userRoledraftToDraftUIState
} from '../api/transformRole';
import {
  AdminRoleDraftUI,
  AdminRoleRequests,
  AdminRolesSliceState,
  IDENTIFIER
} from './common';
import { rolesAdapter, rolesSelectors } from './adapter';
import { updateRole, setDrafts, setDraft, removeDraft } from './slice';
import { roleRawSelector } from './selector';

export const fetchAdminRoles = createAsyncPaginationThunk(
  IDENTIFIER,
  rolesSelectors,
  getAdminRoles
);

export const fetchAdminRole = createAsyncThunk<
  UserRoleInfo,
  string,
  { state: AdminRolesSliceState }
>(`${IDENTIFIER}/fetchAdminRole`, (id, { dispatch }) =>
  getAdminRole(id).then(role => {
    if (role.drafts) {
      dispatch(
        setDrafts(
          role.drafts.map(draft => ({
            raw: draft,
            ui: draftToDraftUIState(draft, role)
          }))
        )
      );
    }
    return role;
  })
);

export const fetchAdminRoleUsers = createAsyncThunk<
  void,
  string,
  { state: AdminRolesSliceState }
>(`${IDENTIFIER}/fetchAdminRole`, (id, { dispatch }) =>
  getAdminUsersByRole(id).then(users => {
    const changes = entityUpdate(
      id,
      rolesAdapter.buildEntity(undefined, roleUsers(id, users))
    );

    dispatch(updateRole(changes));
  })
);

export const fetchAdminRoleRequests = createAsyncThunk<
  AdminRoleRequests,
  void,
  { state: AdminRolesSliceState }
>(`${IDENTIFIER}/fetchAdminRoleRequests`, () =>
  Promise.allSettled([
    getAdminRoleRequestsReceived(),
    getAdminRoleRequestsSent()
  ]).then(([received, sent]) => {
    const receivedResult = promiseSettledResult(received).value ?? [];
    const sentResult = promiseSettledResult(sent).value ?? [];
    const all = [...receivedResult, ...sentResult];

    return {
      received: receivedResult.map(requestToRequestUIState),
      sent: sentResult.map(requestToRequestUIState),
      all
    };
  })
);

export const updateRoleLdap = createAsyncThunk<
  void,
  { id: string; ldapGroup: string },
  { state: AdminRolesSliceState }
>(`${IDENTIFIER}/updateRoleInfo`, ({ id, ldapGroup }, { dispatch, getState }) =>
  editAdminRole(id, { ldapGroup }).then(draft => {
    const roleState = roleRawSelector(id)(getState());

    if (roleState) {
      dispatch(
        setDraft({
          raw: { draft } as UserRoleInfoDraft,
          ui: userRoledraftToDraftUIState(draft, roleState)
        })
      );
    }
  })
);

export const approveEditRole = createAsyncThunk<
  void,
  AdminRoleDraftUI,
  { state: AdminRolesSliceState }
>(`${IDENTIFIER}/approveEditAdminRole`, (draft, { dispatch }) =>
  approveEditAdminRole(draft.id).then(() => {
    const changes = entityUpdate(
      draft.originalId,
      rolesAdapter.buildEntity(undefined, { ldapGroup: draft.next })
    );

    dispatch(updateRole(changes));
    dispatch(removeDraft(draft.id));
  })
);

export const rejectEditRole = createAsyncThunk<
  void,
  AdminRoleDraftUI,
  { state: AdminRolesSliceState }
>(`${IDENTIFIER}/rejectEditAdminRole`, (draft, { dispatch }) =>
  rejectEditAdminRole(draft.id).then(() => {
    dispatch(removeDraft(draft.id));
  })
);
