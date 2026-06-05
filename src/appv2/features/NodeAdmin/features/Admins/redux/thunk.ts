import { createAsyncThunk } from '@reduxjs/toolkit';
import { createAsyncPaginationThunk } from 'src/store/utils/pagination';
import { entityUpdate } from 'src/store/utils/entities';
import { AppThunkAction } from 'src/store';
import { userIsCreateDraft } from 'src/appv2/utils/api/user';
import {
  getAdminUsers,
  getAllAdminRoles,
  getAdminUserRequestsReceived,
  getAdminUserRequestsSent,
  createAdminUsers,
  editAdminUserRoles,
  getAdminUser,
  approveAdminUser,
  rejectAdminUser,
  approveResetMFA,
  rejectResetMFA
} from 'src/appv2/services';
import {
  UserInfo,
  GetUsersApiParams,
  PatchUserRolesApiParams,
  UserRoleInfo,
  AddAdminUserPayload,
  AddAdminUserResponse,
  UserInfoDraft
} from 'src/types';
import {
  userRoles,
  requestToRequestUIState,
  draftToDraftUIState,
  userInfoDraftUIState
} from '../api/transformUser';
import { paginatedAdminsAdapter, paginatedAdminsSelectors } from './adaptors';
import {
  AdminUserInfoUI,
  AdminsSliceState,
  AdminsState,
  IDENTIFIER,
  AdminUserRequestsEntity,
  AdminUserDraftUI
} from './common';
import { adminRolesSelector, adminRawSelector } from './selector';
import {
  setAdmin,
  updateAdmin,
  setDrafts,
  setDraft,
  removeDraft,
  removeAdmin
} from './slice';

export const setAdminUserRoles =
  ({
    id,
    roleIds,
    roles
  }: {
    id: string;
    roleIds?: string[];
    roles?: UserRoleInfo[];
  }): AppThunkAction<void, AdminsSliceState> =>
  (dispatch, getState) => {
    const state = getState();
    const rolesState = roles ?? adminRolesSelector(state);
    const userRoleIds = roleIds ?? adminRawSelector(id)(state)?.roles;

    if (userRoleIds) {
      const changes = entityUpdate(
        id,
        paginatedAdminsAdapter.buildEntity(
          undefined,
          userRoles(userRoleIds, rolesState)
        )
      );

      dispatch(updateAdmin(changes));
    }
  };

export const fetchAdminUsers = createAsyncPaginationThunk<
  UserInfo,
  AdminUserInfoUI,
  AdminsState,
  GetUsersApiParams
>(IDENTIFIER, paginatedAdminsSelectors, getAdminUsers);

export const fetchAllAdminRoles = createAsyncThunk<
  UserRoleInfo[] | undefined,
  void,
  { state: AdminsSliceState }
>(`${IDENTIFIER}/fetchAllAdminRoles`, (_, { getState }) => {
  const rolesState = adminRolesSelector(getState());

  return rolesState.length ? undefined : getAllAdminRoles();
});

export const fetchAdminUserRequestsReceived =
  createAsyncThunk<AdminUserRequestsEntity>(
    `${IDENTIFIER}/fetchAdminUserRequestsReceived`,
    () =>
      getAdminUserRequestsReceived().then(requests => ({
        raw: requests,
        ui: requests.map(requestToRequestUIState)
      }))
  );

export const fetchAdminUserRequestsSent =
  createAsyncThunk<AdminUserRequestsEntity>(
    `${IDENTIFIER}/fetchAdminUserRequestsSent`,
    () =>
      getAdminUserRequestsSent().then(requests => ({
        raw: requests,
        ui: requests.map(requestToRequestUIState)
      }))
  );

export const fetchAdminUser = createAsyncThunk<
  void,
  string,
  { state: AdminsSliceState }
>(`${IDENTIFIER}/fetchAdminUser`, (id: string, { dispatch, getState }) =>
  getAdminUser(id).then(user => {
    const rolesState = adminRolesSelector(getState());

    dispatch(setAdmin(user));

    if (userIsCreateDraft(user)) {
      dispatch(
        setDraft({
          raw: { draft: user } as UserInfoDraft,
          ui: userInfoDraftUIState(user, user, rolesState)
        })
      );
    } else {
      dispatch(setAdminUserRoles({ id }));

      if (user.drafts) {
        dispatch(
          setDrafts(
            user.drafts.map(draft => ({
              raw: draft,
              ui: draftToDraftUIState(draft, user, rolesState)
            }))
          )
        );
      }
    }
  })
);

export const updateAdminUserRoles = createAsyncThunk<
  void,
  { id: string; payload: PatchUserRolesApiParams },
  { state: AdminsSliceState }
>(`${IDENTIFIER}/updateUserRoles`, ({ id, payload }, { dispatch, getState }) =>
  editAdminUserRoles(id, payload).then(draft => {
    const state = getState();
    const userState = adminRawSelector(id)(state);
    const rolesState = adminRolesSelector(state);

    if (userState) {
      dispatch(
        setDraft({
          raw: { draft } as UserInfoDraft,
          ui: userInfoDraftUIState(draft, userState, rolesState)
        })
      );
    }
  })
);

export const addAdminUser = createAsyncThunk<
  AddAdminUserResponse,
  AddAdminUserPayload,
  { state: AdminsSliceState }
>(`${IDENTIFIER}/addAdminUser`, (request, { dispatch }) =>
  createAdminUsers(request).then(response => {
    dispatch(fetchAdminUserRequestsSent());
    return response;
  })
);

export const approveAddAdminUser = createAsyncThunk<
  void,
  AdminUserDraftUI,
  { state: AdminsSliceState }
>(`${IDENTIFIER}/approveAddAdminUser`, (draft, { dispatch }) =>
  approveAdminUser(draft.id).then(() => {
    dispatch(fetchAdminUser(draft.id));
    dispatch(removeDraft(draft.id));
  })
);

export const rejectAddAdminUser = createAsyncThunk<
  void,
  AdminUserDraftUI,
  { state: AdminsSliceState }
>(`${IDENTIFIER}/rejectAddAdminUser`, (draft, { dispatch }) =>
  rejectAdminUser(draft.id).then(() => {
    dispatch(removeAdmin(draft.id));
    dispatch(removeDraft(draft.id));
  })
);

export const approveEditAdminUser = createAsyncThunk<
  void,
  AdminUserDraftUI,
  { state: AdminsSliceState }
>(`${IDENTIFIER}/approveEditAdminUser`, (draft, { dispatch }) =>
  approveAdminUser(draft.id).then(() => {
    dispatch(setAdminUserRoles({ id: draft.originalId, roleIds: draft.next }));
    dispatch(removeDraft(draft.id));
  })
);

export const rejectEditAdminUser = createAsyncThunk<
  void,
  AdminUserDraftUI,
  { state: AdminsSliceState }
>(`${IDENTIFIER}/rejectEditAdminUser`, (draft, { dispatch }) =>
  rejectAdminUser(draft.id).then(() => {
    dispatch(removeDraft(draft.id));
  })
);

export const approveMfaAdminUser = createAsyncThunk<
  void,
  AdminUserDraftUI,
  { state: AdminsSliceState }
>(`${IDENTIFIER}/approveMfaAdminUser`, (draft, { dispatch }) =>
  approveResetMFA(draft.originalId).then(() => {
    dispatch(removeDraft(draft.id));
  })
);

export const rejectMfaAdminUser = createAsyncThunk<
  void,
  AdminUserDraftUI,
  { state: AdminsSliceState }
>(`${IDENTIFIER}/rejectMfaAdminUser`, (draft, { dispatch }) =>
  rejectResetMFA(draft.originalId).then(() => {
    dispatch(removeDraft(draft.id));
  })
);
