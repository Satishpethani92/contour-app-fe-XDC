import React from 'react';
import { Redirect, Route, Switch } from 'react-router-dom';
import { MainRoutes } from 'src/appv2/routes';
import { routes, routesConfig } from './config';

export const Routes = () => (
  <Switch>
    {routesConfig.map((props, index) => (
      <Route key={index} {...props} />
    ))}
    <Redirect exact path={MainRoutes.ERROR} to={routes.NotFound} />
  </Switch>
);

export default Routes;
