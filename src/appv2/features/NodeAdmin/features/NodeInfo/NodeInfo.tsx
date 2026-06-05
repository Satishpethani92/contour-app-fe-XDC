import React, { useEffect } from 'react';
import MainDashboardLayout from 'src/appv2/layouts/MainDashboardLayout';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { useAppDispatch } from 'src/store';
import { AppI18nProvider, translations, useAppI18nContext } from './i18n';
import NodeInformationModule, { fetchNodeDetails, IDENTIFIER } from './redux';
import NodeDetails from './NodeDetails';
import { OneLoader } from '@contour/ui-templates';
import { Text } from '@contour/ui-templates/components';
import { useSelector } from 'react-redux';
import { nodeDetailsSelector } from './redux';

const NodeInformation = () => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const { x500name } = useSelector(nodeDetailsSelector) || {};

  useEffect(() => {
    dispatch(fetchNodeDetails());
  }, [dispatch]);

  return (
    <MainDashboardLayout title={t('nodeInformation')}>
      {{
        content: (
          <OneLoader
            full
            loading={pending}
            fallback={() => !x500name && <Text>{t('error')}</Text>}
          >
            <NodeDetails />
          </OneLoader>
        )
      }}
    </MainDashboardLayout>
  );
};

export default () => (
  <DynamicModuleLoader modules={[NodeInformationModule]}>
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <NodeInformation />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
