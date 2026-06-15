import { TFunction } from 'react-i18next';
import { generatePath } from 'react-router-dom';
import { UserPrivileges } from 'src/appv2/utils/status/userPrivileges';
import { UserPrivilegeType } from 'src/types';
import { routes } from './routes';

export function getAdminRolePath(id: string) {
  return id && generatePath(routes.AdminRolesRole, { id });
}

export function getAdminDescription(
  description: string | null,
  type: UserPrivileges<UserPrivilegeType>,
  t: TFunction
) {
  if (description !== null) return description;
  if (type.SUPERADMIN || type.IDENTITYADMIN)
    return t('roleDescription', { context: type.state });
  return null;
}
