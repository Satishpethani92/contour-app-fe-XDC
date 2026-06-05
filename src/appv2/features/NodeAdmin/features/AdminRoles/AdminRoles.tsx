import React from 'react';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { AppI18nProvider, translations } from './i18n';
import adminRolesModule, { IDENTIFIER } from './redux';
import { Routes } from './routes';

const AdminRolesConsole = () => <Routes />;

export default () => (
  <DynamicModuleLoader modules={adminRolesModule}>
    <AppI18nProvider
      namespace={IDENTIFIER}
      fallbackNs={['NodeAdmin']}
      resources={translations}
    >
      <AdminRolesConsole />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
