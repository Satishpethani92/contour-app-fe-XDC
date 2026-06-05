import React from 'react';
import { Alert } from '@contour/ui-templates/components';
import { UserRoleInfo } from 'src/types';
import { isEmpty } from 'src/appv2/utils/validation';
import { useAppI18nContext } from '../i18n';

type AdminsUserRolesEmptyAlertProps = {
  value: UserRoleInfo[];
};

const AdminsUserRolesEmptyAlert = ({
  value
}: AdminsUserRolesEmptyAlertProps) => {
  const t = useAppI18nContext();

  return isEmpty(value) ? (
    <Alert
      message={t('alert:emptyUserRoles')}
      type="warning"
      margin={{ bottom: 'large' }}
    />
  ) : null;
};

export default AdminsUserRolesEmptyAlert;
