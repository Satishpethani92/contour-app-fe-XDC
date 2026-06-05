import React, { useMemo, useCallback } from 'react';
import { useSelector } from 'react-redux';
import {
  Route,
  Redirect,
  RouteComponentProps,
  RouteProps
} from 'react-router-dom';
import { OneLoader } from '@contour/ui-templates';
import { appIsInitializedSelector } from 'src/appv2/modules/app/selector';
import { userService } from 'src/app/services/user.service';
import { UserPartyType } from 'src/types';
import { userHasCurrentSelector } from 'src/appv2/modules/user';
import { MainRoutes } from './routes';
import { useRouteHome } from './hooks';

export type AppRouteProps = Pick<RouteProps, 'path' | 'exact' | 'component'> & {
  /**
   * @description
   * If the prop allowedRoles is not passed to a private route,
   * then the private route will be accessible by all the ROLES.
   */
  allowedRoles?: UserPartyType[];
  /**
   * @description
   * true: route only accesible to logged in user.
   * false: route will not accesible to logged in user.
   * undefined: un-restricted route.
   */
  isRoutePrivate?: boolean;
  /** @deprecated legacy */
  form?: string;
};

export const AppRoute: React.FC<AppRouteProps> = ({
  isRoutePrivate,
  component: Component,
  allowedRoles,
  ...restProps
}) => {
  const isAppInitialised = useSelector(appIsInitializedSelector);
  const hasCurrentUser = useSelector(userHasCurrentSelector);
  const userRole = userService.currentRole as UserPartyType;
  const [, GoHome] = useRouteHome();

  const hasPermission = useMemo(
    () =>
      !allowedRoles ||
      (allowedRoles &&
        userRole &&
        allowedRoles.some(allowedRole => allowedRole === userRole)),
    [allowedRoles, userRole]
  );

  const privateComponent = useCallback(
    (renderedProps: RouteComponentProps) => {
      if (!Component) return <Redirect to={MainRoutes.ERROR} />;
      if (isRoutePrivate === true) {
        return hasPermission ? (
          <OneLoader loading={!isAppInitialised} full>
            <Component {...restProps} {...renderedProps} />
          </OneLoader>
        ) : (
          GoHome
        );
      } else if (isRoutePrivate === false) {
        if (!hasCurrentUser) {
          return <Component {...restProps} {...renderedProps} />;
        }
        return GoHome;
      }
      return <Component {...restProps} {...renderedProps} />;
    },
    [
      Component,
      isRoutePrivate,
      restProps,
      hasPermission,
      isAppInitialised,
      GoHome,
      hasCurrentUser
    ]
  );

  return <Route {...restProps} render={privateComponent} />;
};

export default AppRoute;
