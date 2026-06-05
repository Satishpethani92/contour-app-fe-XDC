import React, { useEffect } from 'react';
import MainDashboardLayout from 'src/appv2/layouts/MainDashboardLayout';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { useAppDispatch } from 'src/store';
import { AppI18nProvider, translations, useAppI18nContext } from './i18n';
import AccountOverviewModule, { fetchLastLoginDate, IDENTIFIER } from './redux';
import AccountDetails from './AccountDetails';
import { IDENTIFIER as USER_PROFILE_IDENTIFIER } from '../../UserProfile';

const AccountOverview = () => {
  const mt = useAppI18nContext();
  const [dispatch] = useAppDispatch();

  useEffect(() => {
    dispatch(fetchLastLoginDate());
  }, [dispatch]);

  return (
    <MainDashboardLayout title={mt('accountOverview')}>
      {{
        content: <AccountDetails />
      }}
    </MainDashboardLayout>
  );
};

export default () => (
  <DynamicModuleLoader modules={[AccountOverviewModule]}>
    <AppI18nProvider
      namespace={IDENTIFIER}
      fallbackNs={[USER_PROFILE_IDENTIFIER]}
      resources={translations}
    >
      <AccountOverview />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
