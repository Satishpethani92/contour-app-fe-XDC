import React from 'react';
import { OneApplicationLayout } from '@contour/ui-templates';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import Logo from 'src/appv2/components/Logo';
import { translations, AppI18nProvider } from './i18n';
import nodeAdminModule, { IDENTIFIER } from './redux';
import { NodeAdminRoutes } from './routes';
import NodeAdminNavigation from './NodeAdminNavigation';
import NodeAdminHeaderRight from './NodeAdminHeaderRight';

const NodeAdminConsole = () => {
  return (
    <OneApplicationLayout>
      {{
        header: {
          left: <Logo />,
          right: <NodeAdminHeaderRight />
        },
        nav: <NodeAdminNavigation />,
        main: <NodeAdminRoutes />
      }}
    </OneApplicationLayout>
  );
};

export default () => (
  <DynamicModuleLoader modules={[nodeAdminModule]}>
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <NodeAdminConsole />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
