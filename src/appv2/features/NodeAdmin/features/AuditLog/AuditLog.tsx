import React from 'react';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { AppI18nProvider, translations } from './i18n';
import { AuditLogTable } from './AuditLogTable';
import AuditLogModule, { IDENTIFIER } from './redux';

export const AuditLog = () => {
  return (
    <DynamicModuleLoader modules={[AuditLogModule]}>
      <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
        <AuditLogTable />
      </AppI18nProvider>
    </DynamicModuleLoader>
  );
};

export default AuditLog;
