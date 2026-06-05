import React from 'react';
import MainDashboardLayout from 'src/appv2/layouts/MainDashboardLayout';
import { Box } from '@contour/ui-templates/components';
import { AppI18nProvider, translations, useAppI18nContext } from './i18n';
import Password from './Password';
import { IDENTIFIER as USER_PROFILE_IDENTIFIER } from '../../UserProfile';

const IDENTFIER = 'LoginProfile';

const Login = () => {
  const mt = useAppI18nContext();
  return (
    <MainDashboardLayout title={mt('login')}>
      {{
        content: (
          <Box width="large">
            <Password />
          </Box>
        )
      }}
    </MainDashboardLayout>
  );
};

export default () => (
  <AppI18nProvider
    namespace={IDENTFIER}
    fallbackNs={[USER_PROFILE_IDENTIFIER]}
    resources={translations}
  >
    <Login />
  </AppI18nProvider>
);
