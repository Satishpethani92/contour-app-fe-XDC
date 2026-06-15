import React from 'react';
import { useEffect } from 'react';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { OneApplicationLayout, OneLoader } from '@contour/ui-templates';
import { useAppDispatch } from 'src/store';
import { MainRoutes } from 'src/appv2/routes';
import HeaderRight from 'src/appv2/components/HeaderRight';
import { useDcListType } from 'src/appv2/features/DcList/hooks';
import { useLocInitialise } from 'src/appv2/features/LetterOfCredit/hooks';
import { initialiseDashboardFromLoc } from './redux';
import { translations, AppI18nProvider, useAppI18nContext } from './i18n';
import { DashboardRoutes } from './routes';
import DashboardNavigation from './DashboardNavigaton';
import DashboardModule, {
  IDENTIFIER,
  initialiseBreadcrumbs,
  setDashboardDcType
} from './redux';
import { DCTYPE_TRANSLATION_MAP } from './utils';
import HeaderLeft from 'src/appv2/components/HeaderLeft';

const Dashboard = () => {
  const [dispatch] = useAppDispatch();
  const dcType = useDcListType();
  const t = useAppI18nContext();

  const pending = useLocInitialise(initialiseDashboardFromLoc());
  useEffect(() => {
    dispatch(setDashboardDcType(dcType));
    dispatch(
      initialiseBreadcrumbs({
        label: t(DCTYPE_TRANSLATION_MAP[dcType]),
        routeTo: MainRoutes.LC_LISTS
      })
    );
  }, [dcType, dispatch, t]);

  return (
    <OneLoader full loading={pending}>
      <OneApplicationLayout type="application">
        {{
          header: {
            left: <HeaderLeft />,
            right: <HeaderRight />
          },
          nav: <DashboardNavigation />,
          main: <DashboardRoutes />
        }}
      </OneApplicationLayout>
    </OneLoader>
  );
};

export default () => (
  <DynamicModuleLoader modules={DashboardModule}>
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <Dashboard />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
