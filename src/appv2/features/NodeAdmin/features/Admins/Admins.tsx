import React from 'react';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { AppI18nProvider, translations } from './i18n';
import adminsModule, { IDENTIFIER } from './redux';
import { Routes } from './routes';

const AdminsConsole = () => <Routes />;

export default () => (
  <DynamicModuleLoader modules={adminsModule}>
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <AdminsConsole />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
