import React from 'react';
import { OneApplicationLayout } from '@contour/ui-templates';
import HeaderRight from 'src/appv2/components/HeaderRight';
import { IDENTIFIER as LOCIDENTIFIER } from 'src/appv2/features/LetterOfCredit/features/DocumentCredit/redux';
import { AppI18nProvider, translations } from './i18n';
import { TemplateRoutes } from './routes';
import TemplatesNavigation from './TemplateNavigation';
import HeaderLeft from 'src/appv2/components/HeaderLeft';

const Templates = () => {
  return (
    <OneApplicationLayout>
      {{
        header: {
          left: <HeaderLeft />,
          right: <HeaderRight />
        },
        nav: <TemplatesNavigation />,
        main: <TemplateRoutes />
      }}
    </OneApplicationLayout>
  );
};

export default () => (
  <AppI18nProvider
    namespace={'Templates'}
    fallbackNs={[LOCIDENTIFIER]}
    resources={translations}
  >
    <Templates />
  </AppI18nProvider>
);
