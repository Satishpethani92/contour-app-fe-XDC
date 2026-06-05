import { EntityState, PayloadAction } from '@reduxjs/toolkit';
import { PaginationEntityState } from 'src/store/utils/pagination/type';
import { ActiveStates } from 'src/appv2/utils/status/activeStates';
import { UserSources } from 'src/appv2/utils/status/userSources';
import {
  UserRoleInfo,
  UserInfo,
  Nullable,
  Values,
  AdminUserRequest,
  UserInfoDraft
} from 'src/types';
import { UserPrivileges } from 'src/appv2/utils/status/userPrivileges';
import { UserAccesses } from 'src/appv2/utils/status/userAccesses';
import { RequestEvents } from 'src/appv2/utils/status/requestEvents';

export const IDENTIFIER = 'NodeAdmin.Admins';

export const AdminUserInfoChangesAction = {
  add: 'add',
  remove: 'remove'
} as const;

export type AdminUserInfoChangesActionType = Values<
  typeof AdminUserInfoChangesAction
>;

export type AdminUserInfoChanges = {
  action: AdminUserInfoChangesActionType;
  value: any;
};

export type AdminUserInfoUI = {
  id: string;
  name: string;
  email: string;
  lastActivityTimestamp: number;
  status: ActiveStates;
  type: UserPrivileges<UserInfo['userType']>;
  source: UserSources;
  roleIds: string[];
  roles: UserRoleInfo[];
};

export type AdminUserRequestUI = {
  id: string;
  originalId: string;
  created: number;
  event: RequestEvents;
  name: string;
  email: string;
  source: UserSources;
};

export type AdminUserRequestsEntity = {
  raw: AdminUserRequest[];
  ui: AdminUserRequestUI[];
};

export type AdminUserRequests = {
  received: AdminUserRequestsEntity;
  sent: AdminUserRequestsEntity;
};

export type AdminUserDraftUI = {
  id: string;
  originalId: string;
  created: number;
  access: UserAccesses;
  event: RequestEvents;
  current: any;
  next: any;
  changes: Nullable<AdminUserInfoChanges[]>;
};

export type AdminUserDraft = {
  raw: UserInfoDraft;
  ui: AdminUserDraftUI;
};

export type AdminsState = {
  hero: boolean;
  admins: PaginationEntityState<UserInfo, AdminUserInfoUI>;
  roles: EntityState<UserRoleInfo>;
  drafts: EntityState<AdminUserDraft>;
  requests: AdminUserRequests;
};

export type AdminsSliceState = {
  [IDENTIFIER]: AdminsState;
};

export type RemoveAction = PayloadAction<string>;
