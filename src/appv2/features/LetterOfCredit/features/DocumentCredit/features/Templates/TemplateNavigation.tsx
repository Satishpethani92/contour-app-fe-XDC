import React from 'react';
import { OneNavigation } from '@contour/ui-templates';
import { Audit, Overview } from '@contour/ui-templates/icons';
import { Text } from '@contour/ui-templates/components';
import useNavigation from 'src/appv2/hooks/useNavigation';
import { routes } from './routes/configs';
import { useAppI18nContext } from './i18n';

const TemplateNavigation = () => {
  const t = useAppI18nContext();

  const navItems = useNavigation({
    navs: [
      {
        label: t('templateNavigation', { context: 'tab1' }),
        icon: <Overview />,
        route: routes.AllTemplates
      },
      {
        label: t('templateNavigation', { context: 'tab2' }),
        icon: <Audit />,
        route: routes.Transactions
      }
    ],
    header: <Text color="steelGrey">{t('title:documentCredit')}</Text>
  });

  return <OneNavigation items={navItems} />;
};

export default TemplateNavigation;
