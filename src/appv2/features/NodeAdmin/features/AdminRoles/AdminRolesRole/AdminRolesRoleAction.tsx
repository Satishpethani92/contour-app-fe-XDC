import React, { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { Button, Box, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { AdminRequestEvent } from 'src/types';
import BasePanel from 'src/appv2/features/NodeAdmin/components/BasePanel';
import { useAppI18nContext } from '../i18n';
import {
  adminDraftSelector,
  AdminRoleInfoUI,
  approveEditRole,
  rejectEditRole
} from '../redux';
import AdminRolesRoleLDAPInput from './AdminRolesRoleLDAPInput';

type AdminRolesRoleActionProps = {
  role: AdminRoleInfoUI;
};

const AdminRolesRoleAction = ({ role: { id } }: AdminRolesRoleActionProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const draft = useSelector(
    adminDraftSelector(id, AdminRequestEvent.EDIT_LDAP_GROUP)
  );

  const submit = useCallback(
    (action: any, message: string) => {
      dispatch(action())
        .then(() => {
          toast.success({
            title: message
          });
        })
        .catch((e: Error) => {
          toast.error({ title: e.message });
        });
    },
    [dispatch]
  );

  const allowed = draft && draft.access.approver;

  return allowed ? (
    <BasePanel approver title={t('editLdapGroupId')}>
      <Box gap="large">
        <AdminRolesRoleLDAPInput value={draft.next} readOnly />
        <Box direction="row" gap="small">
          <Button
            primary
            label={t('approve')}
            disabled={pending}
            onClick={() => {
              submit(() => approveEditRole(draft), t('toast:requestApproved'));
            }}
          />
          <Button
            label={t('reject')}
            disabled={pending}
            onClick={() => {
              submit(() => rejectEditRole(draft), t('toast:requestRejected'));
            }}
          />
        </Box>
      </Box>
    </BasePanel>
  ) : null;
};

export default AdminRolesRoleAction;
