import React, { lazy } from 'react';
import { Redirect, RouteProps } from 'react-router-dom';
import { routes as r } from 'src/appv2/features/NodeAdmin/routes';
import { MainRoutes } from 'src/appv2/routes';

const root = r.Identities;

export const routes = {
  Root: root,
  IdentityDetails: `${root}/:id`
} as const;

export const routesConfig: RouteProps[] = [
  {
    exact: true,
    path: routes.IdentityDetails,
    component: lazy(
      () =>
        import(
          'src/appv2/features/NodeAdmin/features/Identities/IdentityDetails'
        )
    )
  },
  {
    exact: true,
    path: routes.Root,
    component: lazy(
      () =>
        import(
          'src/appv2/features/NodeAdmin/features/Identities/IdentitiesList'
        )
    )
  },
  {
    component: () => <Redirect to={MainRoutes.ERROR} />
  }
];
