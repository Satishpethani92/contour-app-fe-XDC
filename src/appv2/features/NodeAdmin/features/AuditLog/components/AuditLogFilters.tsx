import { OneFiltersDate, OneFiltersGrid } from '@contour/ui-templates';
import React from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import { DateTimeFormat } from 'src/appv2/utils/moment';
import { useAppI18nContext } from '../i18n';
import { auditLogDateSelector, setDateRange, setSearch } from '../redux';
import AuditLogEventsFilter from './AuditLogEventsFilter';
import AuditLogSearch from './AuditLogSearch';
import AuditLogStatusFilter from './AuditLogStatusFilter';

const AuditLogFilters = () => {
  const [dispatch] = useAppDispatch();
  const mt = useAppI18nContext();
  const dateValue = useSelector(auditLogDateSelector);

  return (
    <OneFiltersGrid
      columns={['30%', '35%', 'small', 'xsmall']}
      gap="small"
      border={{ style: 'hidden' }}
    >
      <AuditLogSearch
        placeholder={mt('searchByUserIpEvent')}
        onChange={v => dispatch(setSearch(v))}
      />
      <OneFiltersDate
        value={dateValue}
        onChange={value => dispatch(setDateRange(value))}
        format={`${DateTimeFormat.ShortDate}-${DateTimeFormat.ShortDate}`}
        clear="Clear"
      />
      <AuditLogEventsFilter />
      <AuditLogStatusFilter />
    </OneFiltersGrid>
  );
};

export default AuditLogFilters;
