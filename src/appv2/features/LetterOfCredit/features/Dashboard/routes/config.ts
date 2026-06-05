import { lazy } from 'react';
import { AppRouteProps } from 'src/appv2/routes';
import { routes as LOCRoutes } from 'src/appv2/features/LetterOfCredit/routes';

export const routes = {
  Overview: `${LOCRoutes.Dashboard}/overview`,
  Messages: `${LOCRoutes.Dashboard}/messages`
} as const;

export const routesConfig: AppRouteProps[] = [
  {
    path: routes.Overview,
    component: lazy(
      () =>
        import(
          'src/appv2/features/LetterOfCredit/features/Dashboard/features/Overview'
        )
    ),
    isRoutePrivate: true
  },
  {
    path: routes.Messages,
    component: lazy(
      () =>
        import(
          'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages'
        )
    ),
    isRoutePrivate: true
  }
];
