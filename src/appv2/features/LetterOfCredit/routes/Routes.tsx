import React from 'react';
import { Redirect, Switch } from 'react-router-dom';
import useQuery from 'src/appv2/hooks/useQuery';
import { AppRoute } from 'src/appv2/routes';
import { routesConfig, routes } from './config';

const LETTER_OF_CREDIT_NEW = routes.LocRoot.substring(
  0,
  routes.LocRoot.lastIndexOf('/')
);

export const Routes = () => {
  const [typeQuery] = useQuery('type');
  return (
    <Switch>
      {routesConfig.map((props, index) => (
        <AppRoute key={index} {...props} />
      ))}
      <Redirect
        exact
        path={LETTER_OF_CREDIT_NEW}
        to={{
          pathname: routes.DocumentCredit,
          search: `?type=${typeQuery}`
        }}
      />
      <Redirect
        exact
        path={routes.LocRoot}
        to={{
          pathname: routes.Dashboard,
          search: `?type=${typeQuery}`
        }}
      />
    </Switch>
  );
};

export default Routes;
