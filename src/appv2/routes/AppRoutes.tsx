import React, { Suspense, lazy } from 'react';
import { Redirect, Route, Switch } from 'react-router-dom';
import { Col, Container } from 'Layouts';
import Header from 'src/appv2/components/Custom/Header';
import Sidemenu from 'src/appv2/components/Custom/Sidemenu';
import { appRoutesConfig, DCRoutesConfig, boleroRoutesConfig } from './config';
import { MainRoutes } from './routes';
import { AppRoute } from './AppRoute';

const AppRoutes = () => {
  return (
    <Suspense fallback={<div />}>
      <Switch>
        {appRoutesConfig.map((props, index) => (
          <AppRoute key={index} {...props} />
        ))}
        <Route
          path={MainRoutes.UI_REQUESTS}
          render={({ match: { url: subPath } }) => {
            return (
              <Container className="is-full">
                <Sidemenu />
                <Col className="contour-main">
                  <Switch>
                    {DCRoutesConfig.map(routeDetail => {
                      const { path, component, ...restDetail } = routeDetail;
                      const validSubPath = `${subPath}${path}`;
                      return (
                        <AppRoute
                          key={validSubPath}
                          path={validSubPath}
                          component={component}
                          {...restDetail}
                        />
                      );
                    })}
                  </Switch>
                </Col>
              </Container>
            );
          }}
        />
        <Route
          path={MainRoutes.UI_BOLERO}
          render={({ match: { url: subPath } }) => {
            return (
              <Container className="is-full">
                <Sidemenu />
                <Col className="contour-main">
                  <Header />
                  <Switch>
                    <AppRoute
                      exact
                      path={subPath}
                      component={lazy(
                        () =>
                          import(
                            'Voltron/features/DP/components/Bolero/BoleroListView'
                          )
                      )}
                      isRoutePrivate
                    />
                    {boleroRoutesConfig.map((routeDetail, i) => {
                      const { path, component, ...restDetail } = routeDetail;
                      const validSubPath = `${subPath}${path}`;
                      return (
                        <AppRoute
                          key={i}
                          path={validSubPath}
                          component={component}
                          {...restDetail}
                        />
                      );
                    })}
                  </Switch>
                </Col>
              </Container>
            );
          }}
        />
        <Redirect exact path={MainRoutes.HOME} to={MainRoutes.LC_LISTS} />
        <Redirect to={MainRoutes.ERROR} />
      </Switch>
    </Suspense>
  );
};

export default AppRoutes;
