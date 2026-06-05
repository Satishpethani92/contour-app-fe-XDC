import React from 'react';
import { generatePath, useHistory } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { BreadCrumbItemProps, Text } from '@contour/ui-templates/components';
import { OneLoader } from '@contour/ui-templates';
import { MainRoutes } from 'src/appv2/routes';
import { PanelWithTitle } from 'src/appv2/components/Panel';
import MainTwoColumnLayout from 'src/appv2/layouts/MainTwoColumnLayout';
import { useAppDispatch } from 'src/store';
import { AppI18nProvider, useAppI18nContext } from '../../../../i18n';
import { fetchRecentDcs } from './redux/thunks';
import { IDENTIFIER, selectAllTransactions } from './redux';
import TransactionsTable from './TransactionsTable';
import TransactionsModule from './redux/module';
import { translations } from './i18n';

const Transactions = () => {
  const [dispatch, pending] = useAppDispatch();
  const t = useAppI18nContext();
  const history = useHistory();

  const allRecentDcs = useSelector(selectAllTransactions);

  useEffect(() => {
    dispatch(fetchRecentDcs());
  }, [dispatch]);

  const breadcrumbs: BreadCrumbItemProps[] = [
    {
      label: t('importDC'),
      onClick: () => {
        history.push(generatePath(MainRoutes.LC_LISTS));
      }
    },
    {
      label: t('recentTransactions')
    }
  ];

  return (
    <MainTwoColumnLayout
      title={t('transactions')}
      subtitle={t('transactions', { context: 'subTitle' })}
      crumbs={breadcrumbs}
    >
      <PanelWithTitle>
        <OneLoader
          full
          loading={pending}
          fallback={() =>
            allRecentDcs.length === 0 && (
              <Text
                color="dark-3"
                margin={{ vertical: 'small' }}
                textAlign="center"
              >
                {t('noTransactions')}
              </Text>
            )
          }
        >
          <TransactionsTable />
        </OneLoader>
      </PanelWithTitle>
    </MainTwoColumnLayout>
  );
};

export default () => (
  <DynamicModuleLoader modules={[TransactionsModule]}>
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <Transactions />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
