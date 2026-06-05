import {
  Nullable,
  AdminRoleRequest,
  UserInfo,
  UserPrivilegeType,
  UserRoleInfo,
  AdminRequestEventType,
  UserRoleInfoDraft
} from 'src/types';
import { UserAccesses } from 'src/appv2/utils/status/userAccesses';
import { PaginationEntityState } from 'src/store/utils/pagination/type';
import { EntityState, PayloadAction } from '@reduxjs/toolkit';
import { RequestEvents } from 'src/appv2/utils/status/requestEvents';
import { UserPrivileges } from 'src/appv2/utils/status/userPrivileges';

export const IDENTIFIER = 'NodeAdmin.AdminRoles';

export type AdminRoleInfoUI = {
  id: string;
  name: string;
  builtin: boolean;
  description: string;
  ldapGroup: string;
  type: UserPrivileges<UserPrivilegeType>;
  userCount: number;
  users: UserInfo[];
};

export type AdminRoleRequestUI = {
  id: string;
  originalId: string;
  created: number;
  event: AdminRequestEventType;
  name: string;
  description: string;
  builtin: boolean;
};

export type AdminRoleRequests = {
  received: AdminRoleRequestUI[];
  sent: AdminRoleRequestUI[];
  all: AdminRoleRequest[];
};

export type AdminRoleDraftUI = {
  id: string;
  originalId: string;
  created: number;
  access: UserAccesses;
  event: RequestEvents;
  current: any;
  next: any;
  changes: Nullable<any>;
};

export type AdminRoleDraft = {
  raw: UserRoleInfoDraft;
  ui: AdminRoleDraftUI;
};

export type AdminRolesState = {
  roles: PaginationEntityState<UserRoleInfo, AdminRoleInfoUI>;
  drafts: EntityState<AdminRoleDraft>;
  requests: AdminRoleRequests;
};

export type AdminRolesSliceState = {
  [IDENTIFIER]: AdminRolesState;
};

export type RemoveAction = PayloadAction<string>;
