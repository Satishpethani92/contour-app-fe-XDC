import React from 'react';
import { Route, Switch } from 'react-router-dom';
import { routesConfig } from './config';

export const Routes = () => (
  <Switch>
    {routesConfig.map((props, index) => (
      <Route key={index} {...props} />
    ))}
  </Switch>
);

export default Routes;
