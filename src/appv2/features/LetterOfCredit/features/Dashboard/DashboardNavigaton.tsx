import React from 'react';
import { useSelector } from 'react-redux';
import { OneNavigation } from '@contour/ui-templates';
import { Overview, Messages } from '@contour/ui-templates/icons';
import { Text } from '@contour/ui-templates/components';
import useNavigation from 'src/appv2/hooks/useNavigation';
import useQuery from 'src/appv2/hooks/useQuery';
import { locEntityIdSelector } from '../../redux';
import { routes } from './routes';
import { useAppI18nContext } from './i18n';

const DashboardNavigation = () => {
  const t = useAppI18nContext();
  const id = useSelector(locEntityIdSelector);
  const [typeQuery] = useQuery('type');

  const navItems = useNavigation({
    navs: !id
      ? []
      : [
          {
            label: t('navigation', { context: 'tab1' }),
            icon: <Overview />,
            route: routes.Overview,
            params: { id },
            search: `?type=${typeQuery}`
          },
          {
            label: t('navigation', { context: 'tab2' }),
            icon: <Messages />,
            route: routes.Messages,
            params: { id },
            search: `?type=${typeQuery}`
          }
        ],
    header: (
      <Text size="xsmall" color="steelGrey">
        {t('navigation', { context: 'header' })}
      </Text>
    )
  });

  return <OneNavigation items={navItems} />;
};

export default DashboardNavigation;
