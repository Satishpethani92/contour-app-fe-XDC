import { matchPath } from 'react-router-dom';
import { appRoutesConfig, DCRoutesConfig } from './config';
import { MainRoutes } from './routes';

export const isLoginPath = (pathname: string) =>
  [MainRoutes.LOGIN, MainRoutes.NODE_ADMIN_LOGIN].some(
    loginPath =>
      !!matchPath(pathname, {
        path: loginPath,
        exact: true
      })
  );

export const isNodeAdminPath = (pathname: string) =>
  [
    MainRoutes.NODE_ADMIN,
    '/admins',
    '/adminroles',
    '/mfa',
    '/sso',
    '/nodeinfo',
    '/auditlog',
    '/userprofile'
  ].some(
    path =>
      !!matchPath(pathname, {
        path,
        exact: false
      })
  );

export const isPublicPath = (pathanme: string) => {
  const routesConfig = [...appRoutesConfig, ...DCRoutesConfig];

  const foundRoute = routesConfig.find(
    routeConfig =>
      !!matchPath(pathanme, { path: routeConfig.path, exact: true })
  );

  return foundRoute ? !foundRoute?.isRoutePrivate : false;
};

export const getLoginPath = (pathname: string) =>
  isNodeAdminPath(pathname) ? MainRoutes.NODE_ADMIN_LOGIN : MainRoutes.LOGIN;
