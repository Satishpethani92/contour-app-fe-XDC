import React, { useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { useAppDispatch } from 'src/store';
import { fetchCurrentUser } from 'src/appv2/modules/user';
import { fetchCurrentUserAllOtherIdentities } from 'src/appv2/modules/identity';
import mfaModule, {
  mfaResetIsRequestedSelector
} from 'src/appv2/features/Login/redux/mfa';
import { useRouteHome, useIsNodeAdminRoute } from 'src/appv2/routes';
import {
  loadUserData,
  logoutApp,
  useAppInitialize
} from 'src/appv2/modules/app';
import { switchUserIdentity } from 'src/appv2/services';
import { Scaffold } from 'src/appv2/features/Login/components';
import { ExceptionMessage } from 'src/types';
import { translations, AppI18nProvider } from './i18n';
import { LoginForm } from './LoginForm';
import LoginSessionExpiredModal from './LoginSessionExpiredModal';
import LoginSetupMfaModal from './LoginSetupMFAModal';
import LoginVerifyMfaModal from './LoginVerifyMFAModal';
import LoginMfaResetRequestSent from './LoginMfaResetRequestSent';
import { persistMFAStatus } from './utils';
import { useRouteHref } from './hooks';

const IDENTIFIER = 'Login';

export function LoginPage() {
  const mfaStatus = useRef('');
  const [dispatch] = useAppDispatch();
  const [initializeWholeApp] = useAppInitialize();
  const isNodeAdminRoute = useIsNodeAdminRoute();
  const [goHome] = useRouteHome();
  const goUrl = useRouteHref();
  const mfaResetIsRequested = useSelector(mfaResetIsRequestedSelector);

  const finalizeLogin = useCallback(async () => {
    try {
      /** @todo remove once the app supports readonly for suspended identity */
      if (!isNodeAdminRoute) {
        const { self } = await dispatch(loadUserData());
        if (!self) {
          const userIdentities = await dispatch(
            fetchCurrentUserAllOtherIdentities()
          );
          if (!userIdentities.length) {
            throw new Error(ExceptionMessage.unregisteredUser);
          }
          await switchUserIdentity(userIdentities[0].party);
        }
      }

      await dispatch(fetchCurrentUser());

      initializeWholeApp({
        callback: goUrl ?? goHome
      });

      persistMFAStatus(mfaStatus.current);
    } catch (exception) {
      dispatch(logoutApp());
      throw exception;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mfaStatus.current, isNodeAdminRoute]);

  return (
    <Scaffold
      modal={
        <>
          <LoginVerifyMfaModal />
          <LoginSetupMfaModal />
          <LoginSessionExpiredModal />
        </>
      }
      main={
        <>
          {mfaResetIsRequested && <LoginMfaResetRequestSent />}
          {!mfaResetIsRequested && (
            <LoginForm
              onLoggedIn={finalizeLogin}
              onUpdateMfaStatus={status => {
                // Don't really need a re-render, just need to park the value
                mfaStatus.current = status;
              }}
            />
          )}
        </>
      }
    />
  );
}

export default () => (
  <DynamicModuleLoader modules={[mfaModule]}>
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <LoginPage />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
