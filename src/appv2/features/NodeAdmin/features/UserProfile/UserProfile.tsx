import { Account, Lock } from '@contour/ui-templates/icons';
import React from 'react';
import {
  useBackToWorkspace,
  useFeatureNavs
} from 'src/appv2/features/NodeAdmin/hooks';
import { UserProfileRoutes, routes } from './routes';
import { AppI18nProvider, translations, useAppI18nContext } from './i18n';

export const IDENTIFIER = 'UserProfile';

const UserProfile = () => {
  const t = useAppI18nContext();
  useBackToWorkspace();
  useFeatureNavs([
    {
      label: t('accountOverview'),
      icon: <Account color="dark-3" />,
      route: routes.AccountOverview,
      divider: t('Account')
    },
    {
      label: t('login'),
      icon: <Lock color="dark-3" />,
      route: routes.Login
    }
  ]);
  return <UserProfileRoutes />;
};

export default () => {
  return (
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <UserProfile />
    </AppI18nProvider>
  );
};
