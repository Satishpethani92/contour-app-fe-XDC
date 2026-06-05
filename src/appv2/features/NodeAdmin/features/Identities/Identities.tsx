import React from 'react';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { AppI18nProvider, translations } from './i18n';
import NodeIdentitiesModule, { IDENTIFIER } from './redux';
import { Routes } from './routes';

export default () => (
  <DynamicModuleLoader modules={NodeIdentitiesModule}>
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <Routes />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
