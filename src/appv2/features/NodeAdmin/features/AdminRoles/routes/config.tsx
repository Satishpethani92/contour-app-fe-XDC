import React, { lazy } from 'react';
import { Redirect, RouteProps } from 'react-router-dom';
import { routes as r } from 'src/appv2/features/NodeAdmin/routes';
import { MainRoutes } from 'src/appv2/routes';

const root = r.AdminRoles;

export const routes = {
  Root: root,
  AdminRolesRole: `${root}/:id`
} as const;

export const routesConfig: RouteProps[] = [
  {
    path: routes.Root,
    exact: true,
    component: lazy(
      () =>
        import(
          'src/appv2/features/NodeAdmin/features/AdminRoles/AdminRolesTabs'
        )
    )
  },
  {
    path: routes.AdminRolesRole,
    exact: true,
    component: lazy(
      () =>
        import(
          'src/appv2/features/NodeAdmin/features/AdminRoles/AdminRolesRole'
        )
    )
  },
  {
    component: () => <Redirect to={MainRoutes.ERROR} />
  }
];
