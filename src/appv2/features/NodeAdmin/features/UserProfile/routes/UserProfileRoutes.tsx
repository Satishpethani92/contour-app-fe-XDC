import React from 'react';
import { Redirect, Switch } from 'react-router-dom';
import { AppRoute } from 'src/appv2/routes';
import { routes as nodeAdminRoutes } from 'src/appv2/features/NodeAdmin/routes';
import { routes, routesConfig } from './config';

export const UserProfileRoutes = () => (
  <Switch>
    {routesConfig.map((props, index) => (
      <AppRoute key={index} {...props} />
    ))}
    <Redirect
      exact
      path={nodeAdminRoutes.UserProfile}
      to={routes.AccountOverview}
    />
  </Switch>
);

export default UserProfileRoutes;
