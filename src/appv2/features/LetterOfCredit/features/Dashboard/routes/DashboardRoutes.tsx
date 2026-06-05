import React from 'react';
import { Redirect, Switch } from 'react-router-dom';
import { AppRoute } from 'src/appv2/routes';
import useQuery from 'src/appv2/hooks/useQuery';
import { routes as LOCRoutes } from 'src/appv2/features/LetterOfCredit/routes';
import { routes, routesConfig } from './config';

export const DashboardRoutes = () => {
  const [typeQuery] = useQuery('type');

  return (
    <Switch>
      {routesConfig.map((props, index) => (
        <AppRoute key={index} {...props} />
      ))}
      <Redirect
        exact
        path={LOCRoutes.Dashboard}
        to={{ pathname: routes.Overview, search: `?type=${typeQuery}` }}
      />
    </Switch>
  );
};

export default DashboardRoutes;
