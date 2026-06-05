import { lazy } from 'react';
import { AppRouteProps } from 'src/appv2/routes';
import { routes as dcRoutes } from 'src/appv2/features/LetterOfCredit/features/DocumentCredit/routes';
import { generatePath } from 'react-router-dom';

// TODO: need to transfer template and recent transactions inside DC Creation
const Root = dcRoutes.Templates;
export const routes = {
  AllTemplates: generatePath(`${Root}/all`),
  Transactions: generatePath(`${Root}/transactions`)
};

export const routesConfig: AppRouteProps[] = [
  {
    path: routes.AllTemplates,
    exact: true,
    component: lazy(
      () =>
        import(
          'src/appv2/features/LetterOfCredit/features/DocumentCredit/features/Templates/features/TemplateList'
        )
    ),
    isRoutePrivate: true
  },
  {
    path: routes.Transactions,
    exact: true,
    component: lazy(
      () =>
        import(
          'src/appv2/features/LetterOfCredit/features/DocumentCredit/features/Templates/features/Transactions'
        )
    ),
    isRoutePrivate: true
  }
];
