import { Nullable, UserInfo, UserRoleInfo, UserRolesInfo } from 'src/types';

export const USER_IDENTIFIER = 'user' as const;

export type UserState = {
  currentUser: Nullable<UserInfo>;
  currentUserRoles: Nullable<UserRolesInfo>;
  userRoleList: UserRoleInfo[];
};

export type UserSliceState = {
  [USER_IDENTIFIER]: UserState;
};
