import { createSelector } from '@reduxjs/toolkit';
import { PRODUCT } from 'src/appv2/constant/Product';
import { UserPrivilege, BusinessAccess, UserRoleInfo } from 'src/types';
import { USER_IDENTIFIER, UserSliceState } from './common';

export const userStateSelector = (state: UserSliceState) =>
  state[USER_IDENTIFIER];

export const userRoleListSelector = createSelector(
  userStateSelector,
  state => state.userRoleList
);

export const userCurrentSelector = createSelector(
  userStateSelector,
  state => state.currentUser
);

export const userCurrentRoleSelector = createSelector(
  userStateSelector,
  state => state.currentUserRoles
);

export const userHasCurrentSelector = createSelector(
  userStateSelector,
  state => !!state.currentUser
);

export const userIsInitialisedSelector = createSelector(
  userCurrentSelector,
  user => !!user
);

export const userIsNodeAdminSelector = createSelector(
  userCurrentSelector,
  user => !!user?.userType.includes(UserPrivilege.NODEADMIN)
);

export const userBusinessActionSelector = createSelector(
  userCurrentRoleSelector,
  roles => {
    const access = roles?.businessAccess ?? [];
    return {
      approver: access.includes(BusinessAccess.APPROVE),
      checker: access.includes(BusinessAccess.CHECK),
      maker: access.includes(BusinessAccess.CREATE)
    };
  }
);

export const isIdentityAdminSelector = createSelector(
  userCurrentSelector,
  currentUser => currentUser?.userType?.includes(UserPrivilege.IDENTITYADMIN)
);

export const userRoleMapSelector = createSelector(
  userRoleListSelector,
  userRoleList => new Map(userRoleList.map(it => [it.id, it]))
);

export const currentUserActiveRoleListSelector = createSelector(
  userCurrentSelector,
  userRoleMapSelector,
  (currentUser, userRoleMap) =>
    currentUser?.activeRoleIds.map(roleId => userRoleMap.get(roleId)) ?? []
);

export const isSuperAdminSelector = createSelector(
  userCurrentSelector,
  userRoleListSelector,
  (currentUser, userRoleList) => {
    const isSuperAdminMap = new Map(
      userRoleList.map(it => [it.id, it.isSuperAdmin])
    );
    return currentUser?.activeRoleIds
      .map(roleId => isSuperAdminMap.get(roleId))
      .some(x => Boolean(x));
  }
);

export const canCurrentUserAccessImportDC = createSelector(
  currentUserActiveRoleListSelector,
  userRoleList =>
    userRoleList
      .filter((it): it is UserRoleInfo => !!it)
      .some(it => it.productAccess?.includes(PRODUCT.DC_IMPORT) ?? false)
);

export const canCurrentUserAccessExportDC = createSelector(
  currentUserActiveRoleListSelector,
  userRoleList =>
    userRoleList
      .filter((it): it is UserRoleInfo => !!it)
      .some(it => it.productAccess?.includes(PRODUCT.DC_EXPORT) ?? false)
);

export const canCurrentUserAccessDC = createSelector(
  canCurrentUserAccessImportDC,
  canCurrentUserAccessExportDC,
  (canAccessImportDC, canAccessExportDC) =>
    canAccessImportDC || canAccessExportDC
);
