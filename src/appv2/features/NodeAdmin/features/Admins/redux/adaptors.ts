import { createEntityAdapter } from '@reduxjs/toolkit';
import { createPaginationAdapter } from 'src/store/utils/pagination';
import { UserRoleInfo } from 'src/types';
import { AdminsState, AdminUserDraft } from './common';
import { userToUserUIState } from '../api/transformUser';

export const paginatedAdminsAdapter = createPaginationAdapter({
  selectId: ({ raw }) => raw.id,
  transformer: userToUserUIState
});

export const paginatedAdminsSelectors =
  paginatedAdminsAdapter.getSelectors<AdminsState>(state => state.admins);

export const adminRolesAdapter = createEntityAdapter<UserRoleInfo>({
  selectId: model => model.id
});

export const adminRolesSelectors = adminRolesAdapter.getSelectors();

export const adminDraftsAdapter = createEntityAdapter<AdminUserDraft>({
  selectId: model => model.raw.draft.id
});

export const adminDraftsSelectors = adminDraftsAdapter.getSelectors();
