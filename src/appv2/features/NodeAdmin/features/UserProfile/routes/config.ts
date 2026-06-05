import { lazy } from 'react';
import { AppRouteProps } from 'src/appv2/routes';
import { routes as nodeAdminRoutes } from 'src/appv2/features/NodeAdmin/routes';

export const routes = {
  AccountOverview: `${nodeAdminRoutes.UserProfile}/overview`,
  Login: `${nodeAdminRoutes.UserProfile}/login`
} as const;

export const routesConfig: AppRouteProps[] = [
  {
    path: routes.AccountOverview,
    component: lazy(
      () =>
        import(
          'src/appv2/features/NodeAdmin/features/UserProfile/features/AccountOverview'
        )
    ),
    isRoutePrivate: true
  },
  {
    path: routes.Login,
    exact: true,
    component: lazy(
      () =>
        import(
          'src/appv2/features/NodeAdmin/features/UserProfile/features/Login'
        )
    ),
    isRoutePrivate: true
  }
];
