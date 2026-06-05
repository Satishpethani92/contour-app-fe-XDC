/* eslint-disable import/prefer-default-export */
import { createElement, PropsWithChildren } from 'react';
import { getI18n, useTranslation, UseTranslationOptions } from 'react-i18next';
import { objectKeys } from 'src/appv2/utils/object';
import { AppI18nContext } from './context';
import { Resource } from './language';

const addLanguageBundles = (resources: Resource, namespace: string) => {
  objectKeys(resources).forEach(key => {
    getI18n().addResourceBundle(key, namespace, resources[key], true, true);
  });
};

type UseAppTranslationOptions = {
  namespace: string;
  // eslint-disable-next-line react/require-default-props
  resources?: Resource;
  // eslint-disable-next-line react/require-default-props
  fallbackNs?: string[];
  // eslint-disable-next-line react/require-default-props
  options?: UseTranslationOptions<any>;
};

const useAppTranslation = ({
  namespace,
  resources,
  fallbackNs,
  options
}: UseAppTranslationOptions) => {
  if (resources && namespace) {
    const newResourceBundles = objectKeys(resources)
      .filter(lang => !getI18n().hasResourceBundle(lang, namespace))
      .reduce((newResources, key) => {
        newResources[key] = resources[key];
        return newResources;
      }, {} as Resource);

    addLanguageBundles(newResourceBundles, namespace);
  }

  const namespaces = fallbackNs ? [namespace, ...fallbackNs] : namespace;

  return useTranslation(namespaces, options);
};

type AppI18nProviderProps = UseAppTranslationOptions;

export const AppI18nProvider = ({
  children,
  ...opts
}: PropsWithChildren<AppI18nProviderProps>) => {
  const { t } = useAppTranslation(opts);

  return createElement(
    AppI18nContext.Provider,
    {
      value: t
    },
    children
  );
};
