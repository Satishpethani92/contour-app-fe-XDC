import { AppRouteProps, MainRoutes } from 'src/appv2/routes';
import ErrorNotFound from '../ErrorNotFound';
import ErrorNoAccess from '../ErrorNoAccess';

const root = MainRoutes.ERROR;

export const routes = {
  NotFound: `${root}/notfound`,
  NoAccess: `${root}/noaccess`
} as const;

export const routesConfig: AppRouteProps[] = [
  {
    path: routes.NotFound,
    exact: true,
    component: ErrorNotFound
  },
  {
    path: routes.NoAccess,
    exact: true,
    component: ErrorNoAccess
  }
];
