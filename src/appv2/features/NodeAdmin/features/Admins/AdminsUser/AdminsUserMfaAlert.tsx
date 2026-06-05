import React from 'react';
import { useSelector } from 'react-redux';
import { toast } from '@contour/ui-templates/components';
import { AdminRequestEvent } from 'src/types';
import { useAppI18nContext } from '../i18n';
import {
  adminDraftSelector,
  AdminUserInfoUI,
  approveMfaAdminUser,
  rejectMfaAdminUser
} from '../redux';
import AdminsUserApproverAlert from './AdminsUserApproverAlert';

type AdminsUserMfaAlertProps = {
  user: AdminUserInfoUI;
};

const AdminsUserMfaAlert = ({ user: { id } }: AdminsUserMfaAlertProps) => {
  const t = useAppI18nContext();
  const draft = useSelector(
    adminDraftSelector(id, AdminRequestEvent.MFA_RESET)
  );

  const canShow = draft && draft.access.approver;

  return canShow ? (
    <AdminsUserApproverAlert
      title={t('alert:requestResetMfa')}
      draft={draft}
      approve={() => approveMfaAdminUser(draft)}
      reject={() => rejectMfaAdminUser(draft)}
      onApprove={() => {
        toast.success({
          title: t('toast:resetMfaApproved')
        });
      }}
      onReject={() => {
        toast.success({
          title: t('toast:resetMfaRejected')
        });
      }}
    />
  ) : null;
};

export default AdminsUserMfaAlert;
