import React from 'react';
import { useSelector } from 'react-redux';
import { OneApplicationLayout } from '@contour/ui-templates';
import { Avatar } from '@contour/ui-templates/components';
import Logo from 'src/appv2/components/Logo';
import { userCurrentSelector } from 'src/appv2/modules/user';
import { translations, AppI18nProvider } from './i18n';
import { Routes } from './routes';

const IDENTFIER = 'Error';

const Error = () => {
  const user = useSelector(userCurrentSelector);

  return (
    <OneApplicationLayout type="application">
      {{
        header: {
          left: <Logo />,
          right: user && <Avatar>{user.displayName}</Avatar>
        },
        main: <Routes />
      }}
    </OneApplicationLayout>
  );
};

export default () => (
  <AppI18nProvider namespace={IDENTFIER} resources={translations}>
    <Error />
  </AppI18nProvider>
);
