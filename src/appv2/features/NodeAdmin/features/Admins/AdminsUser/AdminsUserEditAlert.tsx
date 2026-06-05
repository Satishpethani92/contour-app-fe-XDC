import React from 'react';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { toast } from '@contour/ui-templates/components';
import { AdminRequestEvent } from 'src/types';
import { isEmpty } from 'src/appv2/utils/validation';
import {
  adminDraftSelector,
  AdminUserInfoUI,
  approveEditAdminUser,
  rejectEditAdminUser
} from '../redux';
import { useAppI18nContext } from '../i18n';
import { routes, routesHash } from '../routes';
import AdminsUserApproverAlert from './AdminsUserApproverAlert';

type AdminsUserEditAlertProps = {
  user: AdminUserInfoUI;
};

const AdminsUserEditAlert = ({ user: { id } }: AdminsUserEditAlertProps) => {
  const t = useAppI18nContext();
  const history = useHistory();
  const draft = useSelector(
    adminDraftSelector(id, AdminRequestEvent.EDIT_USER)
  );

  const canShow = draft && draft.access.approver;

  return canShow ? (
    <AdminsUserApproverAlert
      title={t('alert:requestEditRoles')}
      draft={draft}
      approve={() => approveEditAdminUser(draft)}
      reject={() => rejectEditAdminUser(draft)}
      onApprove={() => {
        isEmpty(draft.next) &&
          history.replace({
            pathname: routes.Root,
            hash: routesHash.RootUsers
          });
        toast.success({
          title: t('toast:editApproved')
        });
      }}
      onReject={() => {
        toast.success({
          title: t('toast:editRejected')
        });
      }}
    />
  ) : null;
};

export default AdminsUserEditAlert;
