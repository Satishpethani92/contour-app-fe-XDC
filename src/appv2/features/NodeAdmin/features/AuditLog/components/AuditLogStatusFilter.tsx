import { OneFiltersSelect } from '@contour/ui-templates';
import React from 'react';
import { TFunction } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import { objectEntries } from 'src/appv2/utils/object';
import { AuditLogStatusType, AuditLogStatus } from 'src/types';
import { useAppI18nContext } from '../i18n';
import { auditLogRequestStatusSelector, setStatusFilter } from '../redux';

const statusOptions = (t: TFunction) =>
  objectEntries(AuditLogStatus).map(([key, value]) => ({
    value: key,
    label: t('statuses', { context: value.toLowerCase() })
  }));

const AuditLogStatusFilter = () => {
  const mt = useAppI18nContext();
  const [dispatch] = useAppDispatch();

  const status = useSelector(auditLogRequestStatusSelector);
  return (
    <OneFiltersSelect
      placeholder={mt('statuses')}
      options={statusOptions(mt)}
      clear={{ position: 'top', label: 'Clear Selected' }}
      labelKey="label"
      valueKey="value"
      value={status || ''}
      onChange={v => {
        dispatch(
          setStatusFilter(v !== '' ? (v as AuditLogStatusType) : undefined)
        );
      }}
    />
  );
};

export default AuditLogStatusFilter;
