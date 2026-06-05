import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Button, toast } from '@contour/ui-templates/components';
import Panel, { PanelButton } from 'src/appv2/components/Panel';
import { AdminRequestEvent } from 'src/types';
import { useAppDispatch } from 'src/store';
import { arrayDifferences } from 'src/appv2/utils/array';
import {
  adminDraftSelector,
  AdminUserInfoUI,
  updateAdminUserRoles
} from '../redux';
import { useAppI18nContext } from '../i18n';
import AdminsUserRolesInput from './AdminsUserRolesInput';
import AdminsUserRolesPendingAlert from './AdminsUserRolesPendingAlert';
import AdminsUserRolesEmptyAlert from './AdminsUserRolesEmptyAlert';

type AdminsUserRolesProps = {
  user: AdminUserInfoUI;
};

const rolesPayload = (current: string[], next: string[]) => {
  const [remove, add] = arrayDifferences(current, next);
  return { add, remove };
};

const AdminsUserRoles = ({ user }: AdminsUserRolesProps) => {
  const { id, status, roleIds } = user;

  const draft = useSelector(
    adminDraftSelector(id, AdminRequestEvent.EDIT_USER)
  );

  const inputRoles = useMemo(
    () => draft?.next ?? roleIds,
    [draft?.next, roleIds]
  );

  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const [edit, setEdit] = useState(false);
  const [value, setValue] = useState(inputRoles);

  const submit = useCallback(() => {
    dispatch(
      updateAdminUserRoles({
        id,
        payload: rolesPayload(roleIds, value)
      })
    )
      .then(() => {
        setEdit(false);

        toast.success({
          title: t('toast:editRoleApproval')
        });
      })
      .catch((e: Error) => {
        toast.error({ title: e.message });
      });
  }, [dispatch, id, roleIds, t, value]);

  useEffect(() => {
    !edit && setValue(inputRoles);
  }, [inputRoles, edit]);

  const editDisabled = pending || status.pending || !!draft;

  return (
    <Panel
      title={t('roles')}
      titleRight={
        <PanelButton
          label={t(edit ? 'cancel' : 'editRoles')}
          disabled={editDisabled}
          onClick={() => {
            setEdit(prevEdit => !prevEdit);
          }}
        />
      }
      containerProps={{ pad: 'large', gap: 'large' }}
    >
      {draft && <AdminsUserRolesPendingAlert draft={draft} />}
      {edit && <AdminsUserRolesEmptyAlert value={value} />}
      <AdminsUserRolesInput
        edit={edit}
        pending={pending}
        value={value}
        onChange={nextValue => {
          setValue(nextValue);
        }}
      />
      {edit && (
        <Button
          primary
          alignSelf="start"
          label={t('save')}
          disabled={pending}
          onClick={submit}
        />
      )}
    </Panel>
  );
};

export default AdminsUserRoles;
