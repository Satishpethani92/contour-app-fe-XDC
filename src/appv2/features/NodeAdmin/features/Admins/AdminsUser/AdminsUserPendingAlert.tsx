import React from 'react';
import { Alert } from '@contour/ui-templates/components';
import { useAppI18nContext } from '../i18n';
import { AdminUserInfoUI } from '../redux';

type AdminsUserPendingAlertProps = {
  user: AdminUserInfoUI;
};

const AdminsUserPendingAlert = ({ user }: AdminsUserPendingAlertProps) => {
  const t = useAppI18nContext();

  return user.status.pending ? (
    <Alert
      message={t('alert:pendingOnboard')}
      type="info"
      margin={{ bottom: 'large' }}
    />
  ) : null;
};

export default AdminsUserPendingAlert;
