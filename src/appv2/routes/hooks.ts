import { useMemo, useCallback, createElement } from 'react';
import {
  useHistory,
  Redirect,
  RedirectProps,
  useLocation
} from 'react-router-dom';
import { isNodeAdminPath } from '.';
import { MainRoutes } from './routes';

export const useIsNodeAdminRoute = () => {
  const { pathname } = useLocation();

  // Since error routes is common. required checking on previous route.
  // TODO: match error routes and use history(-1) to determine admin routes.

  return useMemo(() => isNodeAdminPath(pathname), [pathname]);
};

type UseRouteHomeOpts = {
  login?: boolean;
};

export const useRouteHome = (
  opts?: UseRouteHomeOpts
): [() => void, React.CElement<RedirectProps, Redirect>] => {
  const isNodeAdminRoute = useIsNodeAdminRoute();
  const { replace } = useHistory();

  const route = opts?.login ? MainRoutes.LOGIN : MainRoutes.HOME;
  const routeAdmin = opts?.login
    ? MainRoutes.NODE_ADMIN_LOGIN
    : MainRoutes.NODE_ADMIN;

  const goHome = useCallback(() => {
    replace(isNodeAdminRoute ? routeAdmin : route);
  }, [isNodeAdminRoute, replace, route, routeAdmin]);

  const GoHome = useMemo(
    () =>
      createElement(Redirect, {
        to: isNodeAdminRoute ? routeAdmin : route
      }),
    [isNodeAdminRoute, route, routeAdmin]
  );

  return [goHome, GoHome];
};
