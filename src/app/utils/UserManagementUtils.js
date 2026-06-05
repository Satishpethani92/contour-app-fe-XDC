import { nameParser } from 'Pipes';
import { UserPrivilegeI18N } from 'src/types';

export const formatAccountRoleName = rawName => {
  if (typeof rawName === 'string') {
    const regex = /OU=.*, O=.*, L=.*, C=.*/;
    const match = rawName.match(regex);
    if (match) {
      return rawName.replace(regex, nameParser.beautify(match[0]));
    }
    return rawName;
  }

  return '';
};

const getI18nKeyFromUserPrivilege = accountRole =>
  UserPrivilegeI18N[accountRole];

const UserManagementUtils = {
  formatAccountRoleName,
  getI18nKeyFromUserPrivilege
};

export default UserManagementUtils;
