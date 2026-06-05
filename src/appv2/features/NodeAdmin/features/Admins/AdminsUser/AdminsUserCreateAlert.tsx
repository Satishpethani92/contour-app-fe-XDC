import React from 'react';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { toast } from '@contour/ui-templates/components';
import { AdminRequestEvent } from 'src/types';
import {
  adminDraftSelector,
  AdminUserInfoUI,
  approveAddAdminUser,
  rejectAddAdminUser
} from '../redux';
import { useAppI18nContext } from '../i18n';
import { routes, routesHash } from '../routes';
import AdminsUserApproverAlert from './AdminsUserApproverAlert';

type AdminsUserCreateAlertProps = {
  user: AdminUserInfoUI;
};

const AdminsUserCreateAlert = ({
  user: { id }
}: AdminsUserCreateAlertProps) => {
  const t = useAppI18nContext();
  const history = useHistory();
  const draft = useSelector(
    adminDraftSelector(id, AdminRequestEvent.INVITE_USER)
  );

  const canShow = draft && draft.access.approver;

  return canShow ? (
    <AdminsUserApproverAlert
      title={t('alert:requestAddUser')}
      draft={draft}
      approve={() => approveAddAdminUser(draft)}
      reject={() => rejectAddAdminUser(draft)}
      onApprove={() => {
        toast.success({
          title: t('toast:addApproved')
        });
      }}
      onReject={() => {
        history.replace({
          pathname: routes.Root,
          hash: routesHash.RootRequests
        });
        toast.success({
          title: t('toast:addRejected')
        });
      }}
    />
  ) : null;
};

export default AdminsUserCreateAlert;
