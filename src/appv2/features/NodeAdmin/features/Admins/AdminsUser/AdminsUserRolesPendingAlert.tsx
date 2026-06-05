import React from 'react';
import { Alert } from '@contour/ui-templates/components';
import { useAppI18nContext } from '../i18n';
import { AdminUserDraftUI } from '../redux';

type AdminsUserRolesPendingAlertProps = {
  draft: AdminUserDraftUI;
};

const AdminsUserRolesPendingAlert = ({
  draft: { access, changes }
}: AdminsUserRolesPendingAlertProps) => {
  const t = useAppI18nContext();

  const canShow = !!changes?.length && (access.requestor || access.benefactor);

  return canShow ? (
    <Alert
      margin={{ bottom: 'large' }}
      message={
        <>
          {t('alert:pendingApprovalRequester')}
          <ul>
            {changes.map(({ action, value }) => (
              <li key={value.id}>
                {t('alert:permissionChanged', {
                  context: action,
                  role: value.name
                })}
              </li>
            ))}
          </ul>
        </>
      }
      type="info"
    />
  ) : null;
};

export default AdminsUserRolesPendingAlert;
