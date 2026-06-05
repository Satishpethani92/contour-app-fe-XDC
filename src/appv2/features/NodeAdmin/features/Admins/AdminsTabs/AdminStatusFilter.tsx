import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { OneFiltersSelect } from '@contour/ui-templates';
import { useAppDispatch } from 'src/store';
import { isEmpty } from 'src/appv2/utils/validation';
import { UserAccountStatus } from 'src/types';
import { useAppI18nContext } from '../i18n';
import { adminsParamsSelector, fetchAdminUsers } from '../redux';

const statusFilterI18n = [
  UserAccountStatus.ACTIVE,
  UserAccountStatus.PENDING_ONBOARDING
];

const AdminStatusFilter = () => {
  const [dispatch] = useAppDispatch();
  const t = useAppI18nContext();
  const { status } = useSelector(adminsParamsSelector) || {};

  const options = useMemo(
    () =>
      statusFilterI18n.map(statusValue => ({
        label: t('filter:statuses', { context: statusValue }),
        value: statusValue
      })),
    [t]
  );

  return (
    <OneFiltersSelect
      placeholder={t('filter:statuses', { context: status })}
      labelKey="label"
      valueKey="value"
      options={options}
      onChange={statusValue => {
        dispatch(
          fetchAdminUsers.page({
            status: isEmpty(statusValue) ? undefined : statusValue
          })
        );
      }}
      value={status}
      clear={{ label: t('filter:clearSelected') }}
    />
  );
};

export default AdminStatusFilter;
