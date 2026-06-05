import React from 'react';
import { Redirect, Switch } from 'react-router-dom';
import { MainRoutes } from 'src/appv2/routes';
import { routes, routesConfig } from './config';
import { NodeAdminRoute } from './NodeAdminRoute';

export const NodeAdminRoutes = () => (
  <Switch>
    {routesConfig.map((props, index) => (
      <NodeAdminRoute key={index} {...props} />
    ))}
    <Redirect exact path={MainRoutes.NODE_ADMIN} to={routes.Admins} />
  </Switch>
);

export default NodeAdminRoutes;
