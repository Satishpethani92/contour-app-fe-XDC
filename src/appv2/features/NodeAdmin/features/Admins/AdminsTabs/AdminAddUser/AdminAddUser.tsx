import React from 'react';
import AddUserModal from './AdminAddUserModal';
import LDAPAddUserModal from './AdminLDAPAddUserModal';
import { useCurrentUserScope } from '../../hooks';

export default () => {
  const currentUserScope = useCurrentUserScope();
  if (currentUserScope.LDAP) return <LDAPAddUserModal />;
  return <AddUserModal />;
};
