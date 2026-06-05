import React from 'react';
import { buildField, Field, FormFieldType } from 'src/appv2/components/Form';
import { useAppI18nContext } from '../i18n';

type AdminRolesRoleLDAPInputProps = {
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  disabled?: boolean;
};

const AdminRolesRoleLDAPInput = ({
  readOnly,
  ...rest
}: AdminRolesRoleLDAPInputProps) => {
  const t = useAppI18nContext();

  return (
    <Field
      margin="none"
      input={buildField(
        {
          ...rest,
          name: 'ldap',
          type: readOnly ? FormFieldType.StaticText : FormFieldType.TextInput,
          label: 'mapToLdapGroup'
        },
        t
      )}
    />
  );
};

AdminRolesRoleLDAPInput.defaultProps = {
  onChange: undefined,
  readOnly: undefined,
  disabled: undefined
};

export default AdminRolesRoleLDAPInput;
