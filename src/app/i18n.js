import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enUS from './translations/en-US.json';
import zhCN from './translations/zh-CN.json';
import zhHK from './translations/zh-HK.json';

export const I18nDefaultNS = 'translation';

const resources = {
  'en-US': {
    [I18nDefaultNS]: enUS
  },
  'zh-HK': {
    [I18nDefaultNS]: zhHK
  },
  'zh-CN': {
    [I18nDefaultNS]: zhCN
  }
};

export const LANGUAGE_LIST = ['en-US', 'zh-CN', 'zh-HK'];

i18n.use(initReactI18next).init({
  resources,
  lng: 'en-US',
  fallbackLng: 'en-US',
  fallbackNS: I18nDefaultNS,
  nsSeparator: false,
  keySeparator: false,
  interpolation: {
    skipOnVariables: false,
    escapeValue: false
  },
  react: {
    nsMode: 'fallback'
  },
  debug: process.env.DEBUG_MODE
});

export default i18n;
