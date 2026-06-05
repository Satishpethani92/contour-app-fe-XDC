import React from 'react';
import { Redirect, Switch } from 'react-router-dom';
import { AppRoute, MainRoutes } from 'src/appv2/routes';
import { routesConfig } from './config';

export const Routes = () => (
  <Switch>
    {routesConfig.map((props, index) => (
      <AppRoute key={index} {...props} />
    ))}
    <Redirect to={MainRoutes.ERROR} />
  </Switch>
);

export default Routes;
