import { lazy } from 'react';
import { pathParamUUID } from 'src/router';
import { AppRouteProps } from 'src/appv2/routes';
import { routes as locRoutes } from 'src/appv2/features/LetterOfCredit/routes';
import { UserParty } from 'src/types';

const root = locRoutes.DemandPresentation;

export const routes = {
  Root: root,
  Create: `${root}/new`,
  View: `${root}/${pathParamUUID('dpid')}`
} as const;

export const routesConfig: AppRouteProps[] = [
  {
    path: routes.Create,
    exact: true,
    allowedRoles: [UserParty.beneficiary],
    component: lazy(
      () =>
        import(
          'src/appv2/features/LetterOfCredit/features/DemandPresentation/features/CreatePresentation'
        )
    )
  },
  {
    path: routes.View,
    exact: true,
    component: lazy(
      () =>
        import(
          'src/appv2/features/LetterOfCredit/features/DemandPresentation/features/ViewPresentation'
        )
    )
  },
  {
    /** @todo */
    component: lazy(() => import('src/appv2/features/Error'))
  }
];
