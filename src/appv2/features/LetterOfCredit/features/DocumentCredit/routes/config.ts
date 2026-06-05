import { lazy } from 'react';
import { pathParamUUID } from 'src/router';
import { AppRouteProps } from 'src/appv2/routes';
import { routes as r } from 'src/appv2/features/LetterOfCredit/routes';
import { UserParty } from 'src/types';

const root = r.DocumentCredit;

export const routes = {
  DocumentCreditCreate: root,
  DocumentCreditView: `${root}/${pathParamUUID('linearId')}`,
  DocumentCreditLatest: `${root}/${pathParamUUID('linearId')}/latest`,
  DocumentCreditAmend: `${root}/${pathParamUUID('linearId')}/amend`,
  DocumentCreditAmendView: `${root}/${pathParamUUID('linearId')}/amend-view`,
  Templates: `${root}/templates`
} as const;

export const routesConfig: AppRouteProps[] = [
  {
    path: routes.DocumentCreditCreate,
    exact: true,
    component: lazy(
      () =>
        import(
          'src/appv2/features/LetterOfCredit/features/DocumentCredit/features/DocumentCreditCreate'
        )
    ),
    isRoutePrivate: true,
    allowedRoles: [UserParty.applicant]
  },
  {
    path: routes.DocumentCreditView,
    exact: true,
    component: lazy(
      () =>
        import(
          'src/appv2/features/LetterOfCredit/features/DocumentCredit/features/DocumentCreditView'
        )
    ),
    isRoutePrivate: true
  },
  {
    path: routes.DocumentCreditLatest,
    exact: true,
    component: lazy(
      () =>
        import(
          'src/appv2/features/LetterOfCredit/features/DocumentCredit/features/DocumentCreditLatest'
        )
    ),
    isRoutePrivate: true
  },
  {
    path: routes.DocumentCreditAmend,
    exact: true,
    component: lazy(
      () =>
        import(
          'src/appv2/features/LetterOfCredit/features/DocumentCredit/features/DocumentCreditAmend'
        )
    ),
    isRoutePrivate: true
  },
  {
    path: routes.DocumentCreditAmendView,
    exact: true,
    component: lazy(
      () =>
        import(
          'src/appv2/features/LetterOfCredit/features/DocumentCredit/features/DocumentCreditAmendView'
        )
    ),
    isRoutePrivate: true
  },
  {
    path: routes.Templates,
    exact: false,
    component: lazy(
      () =>
        import(
          'src/appv2/features/LetterOfCredit/features/DocumentCredit/features/Templates'
        )
    ),
    isRoutePrivate: true
  }
];
