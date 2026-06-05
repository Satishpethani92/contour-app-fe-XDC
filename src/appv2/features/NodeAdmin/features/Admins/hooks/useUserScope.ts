import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { userCurrentSelector } from 'src/appv2/modules/user';
import { userSources, userIsLDAPUser } from 'src/appv2/utils/api/user';

export type UserScopeInfo = ReturnType<typeof userSources> & {
  LDAP: boolean;
};

export function useCurrentUserScope(): UserScopeInfo {
  const user = useSelector(userCurrentSelector);
  return useMemo(() => {
    if (user) {
      return { ...userSources(user), LDAP: userIsLDAPUser(user) };
    }
    return {
      SAML: false,
      BUILTIN: false,
      LDAP: false,
      state: 'BUILT-IN'
    };
  }, [user]);
}
