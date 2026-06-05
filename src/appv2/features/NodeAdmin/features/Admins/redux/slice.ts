import { createSlice, PayloadAction, Update } from '@reduxjs/toolkit';
import { PaginationEntity } from 'src/store/utils/pagination/type';
import { UserInfo } from 'src/types';
import {
  adminDraftsAdapter,
  adminRolesAdapter,
  paginatedAdminsAdapter
} from './adaptors';
import {
  IDENTIFIER,
  AdminsState,
  AdminUserInfoUI,
  RemoveAction,
  AdminUserDraft
} from './common';
import {
  fetchAdminUserRequestsReceived,
  fetchAdminUserRequestsSent,
  fetchAdminUsers,
  fetchAllAdminRoles
} from './thunk';

const initialState: AdminsState = {
  /** @todo disabled for now. requires business logic for empty state in seperate ticket */
  hero: false,
  admins: paginatedAdminsAdapter.getInitialState({ page: 1, size: 20 }),
  roles: adminRolesAdapter.getInitialState(),
  drafts: adminDraftsAdapter.getInitialState(),
  requests: {
    received: {
      raw: [],
      ui: []
    },
    sent: {
      raw: [],
      ui: []
    }
  }
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    hideHero(state) {
      state.hero = false;
    },
    setAdmin(state, { payload }: PayloadAction<UserInfo>) {
      paginatedAdminsAdapter.setOne(state.admins, payload);
    },
    updateAdmin(
      state,
      {
        payload
      }: PayloadAction<Update<PaginationEntity<UserInfo, AdminUserInfoUI>>>
    ) {
      paginatedAdminsAdapter.updateOne(state.admins, payload);
    },
    removeAdmin(state, { payload }: RemoveAction) {
      paginatedAdminsAdapter.removeOne(state.admins, payload);
    },
    setDrafts(state, { payload }: PayloadAction<AdminUserDraft[]>) {
      adminDraftsAdapter.setMany(state.drafts, payload);
    },
    setDraft(state, { payload }: PayloadAction<AdminUserDraft>) {
      adminDraftsAdapter.setOne(state.drafts, payload);
    },
    removeDraft(state, { payload }: RemoveAction) {
      adminDraftsAdapter.removeOne(state.drafts, payload);
    }
  },
  extraReducers: builder => {
    paginatedAdminsAdapter.getReducersBuilder(
      builder,
      fetchAdminUsers,
      'admins'
    );

    builder.addCase(fetchAllAdminRoles.fulfilled, (state, { payload }) => {
      payload && adminRolesAdapter.setAll(state.roles, payload);
    });

    builder.addCase(
      fetchAdminUserRequestsReceived.fulfilled,
      (state, { payload }) => {
        state.requests = { ...state.requests, received: payload };
      }
    );

    builder.addCase(
      fetchAdminUserRequestsSent.fulfilled,
      (state, { payload }) => {
        state.requests = { ...state.requests, sent: payload };
      }
    );
  }
});

const { actions, reducer } = slice;

export const {
  hideHero,
  setAdmin,
  updateAdmin,
  removeAdmin,
  setDrafts,
  setDraft,
  removeDraft
} = actions;

export default reducer;
