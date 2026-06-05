import { createContext, useContext } from 'react';
import { getI18n } from 'react-i18next';

export const AppI18nContext = createContext(getI18n().t);

export const useAppI18nContext = () => {
  return useContext(AppI18nContext);
};
