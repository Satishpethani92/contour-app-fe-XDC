import { lazy } from 'react';
import { AppRouteProps, MainRoutes } from 'src/appv2/routes';

const root = MainRoutes.LETTER_OF_CREDIT;

export const routes = {
  LocRoot: root,
  Dashboard: `${root}/dashboard`,
  DocumentCredit: `${root}/dc`,
  DemandPresentation: `${root}/dp`
} as const;

export const routesConfig: AppRouteProps[] = [
  {
    path: routes.Dashboard,
    component: lazy(
      () => import('src/appv2/features/LetterOfCredit/features/Dashboard')
    ),
    isRoutePrivate: true
  },
  {
    path: routes.DocumentCredit,
    component: lazy(
      () => import('src/appv2/features/LetterOfCredit/features/DocumentCredit')
    ),
    isRoutePrivate: true
  },
  {
    path: routes.DemandPresentation,
    component: lazy(
      () =>
        import('src/appv2/features/LetterOfCredit/features/DemandPresentation')
    ),
    isRoutePrivate: true
  }
];
