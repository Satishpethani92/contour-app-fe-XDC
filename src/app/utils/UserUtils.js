import { USER_SCOPE } from '../../appv2/constant/User';

const buildPermissionMap = (userRoleList, user) => {
  const userRoleMap = new Map(userRoleList.map(it => [it.id, it]));

  const businessAccessSet = new Set(
    user.activeRoleIds
      .map(roleId => userRoleMap.get(roleId) ?? {}) // Fix for Switch Identity, allow if current user activeRoles has other Identity roles.
      .map(roleData => roleData.businessAccess ?? [])
      .reduce((acc, cur) => [...acc, ...cur], [])
  );

  return {
    isMaker: businessAccessSet.has('CREATE'),
    isChecker: businessAccessSet.has('CHECK'),
    isApprover: businessAccessSet.has('APPROVE')
  };
};

const getUserPropertiesMap = user =>
  new Map(
    (user?.properties ?? []).map(it => [it.propertyKey, it.propertyValue])
  );

const getUserScope = user => {
  if (!user) {
    return null;
  }
  if (user.scopedId?.startsWith(USER_SCOPE.SAML)) {
    return USER_SCOPE.SAML;
  }
  if (user.scopedId?.startsWith(USER_SCOPE.BUILTIN)) {
    return USER_SCOPE.BUILTIN;
  }
  if (user.scopedId?.startsWith(USER_SCOPE.LDAP)) {
    return USER_SCOPE.LDAP;
  }
  return null;
};

const UserUtils = {
  buildPermissionMap,
  getUserPropertiesMap,
  getUserScope
};

export default UserUtils;
