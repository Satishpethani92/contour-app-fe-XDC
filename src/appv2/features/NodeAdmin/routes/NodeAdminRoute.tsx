import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Redirect } from 'react-router-dom';
import {
  userHasCurrentSelector,
  userIsNodeAdminSelector
} from 'src/appv2/modules/user';
import {
  AppRoute,
  AppRouteProps,
  MainRoutes,
  useIsNodeAdminRoute
} from 'src/appv2/routes';
import { routes } from 'src/appv2/features/Error';

export const NodeAdminRoute = (props: AppRouteProps) => {
  const hasCurrentUser = useSelector(userHasCurrentSelector);
  const isNodeAdmin = useSelector(userIsNodeAdminSelector);
  const isNodeAdminRoute = useIsNodeAdminRoute();

  const Component = useMemo(() => {
    if (isNodeAdminRoute) {
      if (!isNodeAdmin) {
        return <Redirect to={routes.NoAccess} />;
      }
      if (!hasCurrentUser) {
        return <Redirect to={MainRoutes.NODE_ADMIN_LOGIN} />;
      }
      return <AppRoute {...props} />;
    }
    return <Redirect to={routes.NotFound} />;
  }, [isNodeAdminRoute, isNodeAdmin, hasCurrentUser, props]);

  return Component;
};

export default NodeAdminRoute;
