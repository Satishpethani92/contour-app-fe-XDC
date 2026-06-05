import { useState, useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { useAppDispatch } from 'src/store';
import { getAppDateTime } from 'src/appv2/utils/moment';
import { useIsNodeAdminRoute, useRouteHome } from 'src/appv2/routes';
import { fetchCurrentUserRoles } from 'src/appv2/modules/user';
import { sessionService } from 'src/app/services/session.service';
import { SiteSettingState } from 'src/types';
import {
  isBNOCacheExpiredSelector,
  bnoCacheLastUpdatedSelector,
  appIsInitializedSelector,
  appSettingsSelector
} from './selector';
import {
  loadInitialDataForApp,
  customizeApp,
  loadUserData,
  logoutApp
} from './thunk';
import { setInitialized } from './slice';
import { fetchCurrentUserAllOtherIdentities } from '../identity';

export function useBNOCacheAlert(): [boolean, string | null, () => void] {
  const { t } = useTranslation();
  const [dismissed, setDismissed] = useState(false);
  const isExpired = useSelector(isBNOCacheExpiredSelector);
  const timestamp = useSelector(bnoCacheLastUpdatedSelector);

  return [
    isExpired,
    dismissed || !isExpired
      ? null
      : t('common.error.bno.cacheExpired', {
          timestamp: getAppDateTime(timestamp),
          productName: process.env.PRODUCT_NAME
        }),
    () => setDismissed(true)
  ];
}

type UseInitializeCallback = () => void;

type UseInitializeCallbackOpts = {
  callback?: UseInitializeCallback;
};

export const useAppInitialize = (): [
  (opts: UseInitializeCallbackOpts) => void,
  boolean
] => {
  const isInitialized = useSelector(appIsInitializedSelector);
  const [dispatch] = useAppDispatch();
  const isNodeAdminRoute = useIsNodeAdminRoute();
  const [goHome] = useRouteHome({ login: true });

  const initializeWholeApp = useCallback(
    ({ callback }: UseInitializeCallbackOpts) => {
      if (!isInitialized) {
        sessionService.setTimer();

        if (isNodeAdminRoute) {
          dispatch(setInitialized(true));
        } else {
          dispatch(customizeApp());
          dispatch(loadUserData()).then(({ self }) => {
            if (!self) {
              dispatch(logoutApp()).then(goHome);
            } else {
              dispatch(loadInitialDataForApp()).then(callback);
              dispatch(fetchCurrentUserAllOtherIdentities());
            }
          });
          dispatch(fetchCurrentUserRoles());
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isInitialized]
  );

  return [initializeWholeApp, isInitialized];
};

export const useAppSettings = () => {
  const appSettings = useSelector(appSettingsSelector);
  return useMemo(() => {
    return {
      isMFAEnabled: appSettings.setting.MFA === SiteSettingState.ENABLE,
      isSSOEnabled: appSettings.setting.SAML === SiteSettingState.ENABLE,
      version: appSettings.cordappVersion,
      authMode: appSettings.authMode
    };
  }, [appSettings]);
};
