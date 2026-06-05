import React from 'react';
import { Redirect, Switch } from 'react-router-dom';
import { AppRoute } from 'src/appv2/routes';
import { routes, routesConfig } from './configs';
import { routes as r } from '../../../routes/config';

export const TemplateRoutes = () => (
  <Switch>
    {routesConfig.map((props, index) => (
      <AppRoute key={index} {...props} />
    ))}
    <Redirect exact path={r.Templates} to={routes.AllTemplates} />
  </Switch>
);

export default TemplateRoutes;
