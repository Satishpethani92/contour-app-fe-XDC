import { createEntityAdapter } from '@reduxjs/toolkit';
import { createPaginationAdapter } from 'src/store/utils/pagination';
import { roleToRoleUIState } from '../api/transformRole';
import { AdminRoleDraft, AdminRolesState } from './common';

export const rolesAdapter = createPaginationAdapter({
  transformer: roleToRoleUIState
});

export const rolesSelectors = rolesAdapter.getSelectors<AdminRolesState>(
  state => state.roles
);

export const adminDraftsAdapter = createEntityAdapter<AdminRoleDraft>({
  selectId: model => model.raw.draft.id
});

export const adminDraftsSelectors = adminDraftsAdapter.getSelectors();
