import { createSlice, PayloadAction, Update } from '@reduxjs/toolkit';
import { PaginationEntity } from 'src/store/utils/pagination/type';
import { UserRoleInfo } from 'src/types';
import { adminDraftsAdapter, rolesAdapter } from './adapter';
import {
  IDENTIFIER,
  AdminRolesState,
  AdminRoleInfoUI,
  AdminRoleDraft,
  RemoveAction
} from './common';
import {
  fetchAdminRoles,
  fetchAdminRole,
  fetchAdminRoleRequests
} from './thunk';

const initialState: AdminRolesState = {
  roles: rolesAdapter.getInitialState({ page: 1, size: 20 }),
  drafts: adminDraftsAdapter.getInitialState(),
  requests: {
    received: [],
    sent: [],
    all: []
  }
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    updateRole(
      state,
      {
        payload
      }: PayloadAction<Update<PaginationEntity<UserRoleInfo, AdminRoleInfoUI>>>
    ) {
      rolesAdapter.updateOne(state.roles, payload);
    },
    setDrafts(state, { payload }: PayloadAction<AdminRoleDraft[]>) {
      adminDraftsAdapter.setMany(state.drafts, payload);
    },
    setDraft(state, { payload }: PayloadAction<AdminRoleDraft>) {
      adminDraftsAdapter.setOne(state.drafts, payload);
    },
    removeDraft(state, { payload }: RemoveAction) {
      adminDraftsAdapter.removeOne(state.drafts, payload);
    }
  },
  extraReducers: builder => {
    rolesAdapter.getReducersBuilder(builder, fetchAdminRoles, 'roles');

    builder.addCase(fetchAdminRole.fulfilled, (state, { payload }) => {
      payload && rolesAdapter.setOne(state.roles, payload);
    });

    builder.addCase(fetchAdminRoleRequests.fulfilled, (state, { payload }) => {
      state.requests = { ...state.requests, ...payload };
    });
  }
});

const { actions, reducer } = slice;

export const { updateRole, setDrafts, setDraft, removeDraft } = actions;

export default reducer;
