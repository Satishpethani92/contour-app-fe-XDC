import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  Field,
  FormFieldType,
  getOptions,
  Option
} from 'src/appv2/components/Form';
import { adminRolesSelector } from '../redux';
import { useAppI18nContext } from '../i18n';

type AdminsUserRolesInputProps = {
  edit: boolean;
  pending: boolean;
  value: string[];
  onChange: (value: string[]) => void;
};

const AdminsUserRolesInput = ({
  edit,
  pending,
  value: valueProp,
  onChange
}: AdminsUserRolesInputProps) => {
  const t = useAppI18nContext();
  const allAdminRoles = useSelector(adminRolesSelector);

  const options = useMemo(
    () => getOptions(allAdminRoles, 'id', 'name'),
    [allAdminRoles]
  );

  const value = useMemo(
    () =>
      valueProp
        .map(roleId => options.find(option => option.value === roleId))
        .filter(option => !!option) as Option[],
    [valueProp, options]
  );

  return (
    <Field
      input={{
        name: 'roles',
        label: t('roles'),
        placeholder: t('addMoreRoles'),
        value,
        options,
        readOnly: !edit,
        disabled: pending,
        onChange: (event: { value: Option[] }) => {
          onChange(event.value.map(({ value: optValue }) => optValue));
        },
        type: FormFieldType.TagInput
      }}
    />
  );
};

export default AdminsUserRolesInput;
