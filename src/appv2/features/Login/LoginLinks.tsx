import React from 'react';
import { Anchor } from '@contour/ui-templates/components';
import AnchorLink from 'src/appv2/components/AnchorLink';
import HR from 'src/appv2/components/HR';
import { useIsNodeAdminRoute, MainRoutes } from 'src/appv2/routes';
import { useAppSettings } from 'src/appv2/modules/app';
import { useAppI18nContext } from './i18n';

const LoginLinks = () => {
  const t = useAppI18nContext();
  const { isSSOEnabled } = useAppSettings();
  const isNodeAdminRoute = useIsNodeAdminRoute();

  return (
    <>
      <AnchorLink
        data-testid="forgot-password"
        alignSelf="start"
        weight="bold"
        label={t('cannotLogin')}
        to={MainRoutes.FORGOT_PASSWORD}
      />
      {isSSOEnabled && (
        <>
          <HR text={t('OR')} margin="xlarge" />
          <Anchor
            data-testid="sso-link"
            alignSelf="start"
            weight="bold"
            label={t('loginViaSSO')}
            href={`${window.location.origin}/saml2/authenticate/default`}
            onClick={() => {
              localStorage.setItem(
                'route',
                isNodeAdminRoute
                  ? MainRoutes.NODE_ADMIN_LOGIN
                  : MainRoutes.LOGIN
              );
            }}
          />
        </>
      )}
    </>
  );
};

export default LoginLinks;
