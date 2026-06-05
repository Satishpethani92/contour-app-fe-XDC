import {
  UserCheckerStatusAction,
  UserRoleInfo,
  UserRolesInfo
} from 'src/types';
import privilegeStates from 'src/appv2/utils/status/userPrivileges';

type UserRoleParam = UserRoleInfo | UserRolesInfo;

const isUserRoleInfo = (role: UserRoleParam): role is UserRoleInfo =>
  !!(role as UserRoleInfo).id;

export const userRoleSuperAdmin = (role?: UserRoleParam) =>
  !!(role?.isSuperAdmin && role?.builtin);

export const userRolePrivilege = (role: UserRoleParam) =>
  privilegeStates(state => {
    if (role.isSuperAdmin) {
      return state.SUPERADMIN;
    }
    if (role.roleEditing) {
      return state.IDENTITYADMIN;
    }
    if (role.userEditing) {
      return state.ADMIN;
    }
    return state.USER;
  });

export const userRoleIsPendingApproval = (role: UserRoleParam) =>
  isUserRoleInfo(role) &&
  !role.status.active &&
  role.status.action === UserCheckerStatusAction.EDITED &&
  role.status.checkResult === null;

export const userRoleOriginalId = (role: UserRoleParam) =>
  isUserRoleInfo(role)
    ? userRoleIsPendingApproval(role)
      ? role.status.prevObjId
      : role.id
    : undefined;
