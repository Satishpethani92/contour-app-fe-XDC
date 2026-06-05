import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import {
  Box,
  Alert,
  Button,
  Paragraph,
  toast
} from '@contour/ui-templates/components';
import { PanelButton } from 'src/appv2/components/Panel';
import { useAppDispatch } from 'src/store';
import { AdminRequestEvent } from 'src/types';
import { useAppI18nContext } from '../i18n';
import { adminDraftSelector, AdminRoleInfoUI, updateRoleLdap } from '../redux';
import AdminRolesRoleLDAPInput from './AdminRolesRoleLDAPInput';

type AdminRolesRoleLDAPProps = {
  role: AdminRoleInfoUI;
};

const AdminRolesRoleLDAP = ({
  role: { id, ldapGroup }
}: AdminRolesRoleLDAPProps) => {
  const draft = useSelector(
    adminDraftSelector(id, AdminRequestEvent.EDIT_LDAP_GROUP)
  );

  const ldapValue = draft?.next ?? ldapGroup;

  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const [staticValue, setStaticValue] = useState(ldapValue);
  const [value, setValue] = useState('');
  const modalRef = useRef<OneModalElement>();

  useEffect(() => {
    setStaticValue(ldapValue);
  }, [ldapValue]);

  const submit = useCallback(
    (nextValue: string) => {
      dispatch(updateRoleLdap({ id, ldapGroup: nextValue }))
        .then(() => {
          toast.success({
            title: t('toast:requestEditLdap')
          });
        })
        .catch((e: Error) => {
          setStaticValue(staticValue);
          toast.error({ title: e.message });
        });
    },
    [dispatch, id, t, staticValue]
  );

  const alert = draft && draft.access.requestor;
  const disabled = pending || !!draft;

  return (
    <Box gap="large">
      {alert && <Alert message={t('alert:requestEditLdap')} type="info" />}
      <AdminRolesRoleLDAPInput
        value={staticValue}
        disabled={disabled}
        readOnly
      />
      <OneModal
        ref={modalRef}
        containerProps={{ width: '560px' }}
        onOpen={() => {
          setValue(staticValue);
        }}
        onClose={() => {
          setValue('');
        }}
      >
        {{
          trigger: (
            <PanelButton
              label={t('editLdapGroupId')}
              alignSelf="start"
              disabled={disabled}
            />
          ),
          header: t('editLdapGroupId'),
          body: (
            <Box gap="large">
              <Paragraph>{t('mapLdapGroupToRoles')}</Paragraph>
              <AdminRolesRoleLDAPInput
                value={value}
                onChange={nextValue => {
                  setValue(nextValue);
                }}
              />
            </Box>
          ),
          action: (
            <Button
              primary
              label={t('save')}
              onClick={() => {
                setStaticValue(value);
                modalRef.current?.close();
                submit(value);
              }}
            />
          )
        }}
      </OneModal>
    </Box>
  );
};

export default AdminRolesRoleLDAP;
