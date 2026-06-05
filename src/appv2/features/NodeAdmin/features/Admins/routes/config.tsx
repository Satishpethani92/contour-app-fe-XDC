import React, { lazy } from 'react';
import { Redirect, RouteProps } from 'react-router-dom';
import { routes as r } from 'src/appv2/features/NodeAdmin/routes';
import { MainRoutes } from 'src/appv2/routes';

const root = r.Admins;

export const routes = {
  Root: root,
  AdminUser: `${root}/:id`
} as const;

export const routesHash = {
  RootUsers: 'users',
  RootRequests: 'requests'
} as const;

export const routesConfig: RouteProps[] = [
  {
    path: routes.Root,
    exact: true,
    component: lazy(
      () => import('src/appv2/features/NodeAdmin/features/Admins/AdminsTabs')
    )
  },
  {
    path: routes.AdminUser,
    exact: true,
    component: lazy(
      () => import('src/appv2/features/NodeAdmin/features/Admins/AdminsUser')
    )
  },
  {
    component: () => <Redirect to={MainRoutes.ERROR} />
  }
];
