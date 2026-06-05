import React, { useState } from 'react';
import { Select } from '@contour/ui-templates/components';
import { useSelector } from 'react-redux';
import { TFunction } from 'i18next';
import { auditLogFilterSelector } from '../redux';
import downloadCsv from '../utils/export';
import { useAppI18nContext } from '../i18n';

const AuditLogExportType = {
  ALL: 'ALL',
  FILTERED: 'FILTERED'
};

const options = (t: TFunction) => {
  return [
    { label: t('exports', { context: 'all' }), value: AuditLogExportType.ALL },
    {
      label: t('exports', { context: 'filtered' }),
      value: AuditLogExportType.FILTERED
    }
  ];
};

const AuditLogExport = () => {
  const [selected, setSelected] = useState();
  const filter = useSelector(auditLogFilterSelector);
  const mt = useAppI18nContext();

  return (
    <Select
      placeholder={mt('exports')}
      value={selected}
      options={options(mt)}
      labelKey="label"
      valueKey="value"
      onChange={({ option }) => {
        option.value === AuditLogExportType.ALL
          ? downloadCsv()
          : downloadCsv(filter);
        setSelected(option);
      }}
      size="small"
    />
  );
};

export default AuditLogExport;
