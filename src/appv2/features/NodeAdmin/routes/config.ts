import { lazy } from 'react';
import { AppRouteProps, MainRoutes } from 'src/appv2/routes';

export const routes = {
  Admins: `${MainRoutes.NODE_ADMIN}/admins`,
  AdminRoles: `${MainRoutes.NODE_ADMIN}/adminroles`,
  Identities: `${MainRoutes.NODE_ADMIN}/identities`,
  MFA: `${MainRoutes.NODE_ADMIN}/mfa`,
  SSO: `${MainRoutes.NODE_ADMIN}/sso`,
  NodeInfo: `${MainRoutes.NODE_ADMIN}/nodeinfo`,
  AuditLog: `${MainRoutes.NODE_ADMIN}/auditlog`,
  UserProfile: `${MainRoutes.NODE_ADMIN}/userprofile`
} as const;

export const routesConfig: AppRouteProps[] = [
  {
    path: routes.Admins,
    component: lazy(
      () => import('src/appv2/features/NodeAdmin/features/Admins')
    ),
    isRoutePrivate: true
  },
  {
    path: routes.AdminRoles,
    component: lazy(
      () => import('src/appv2/features/NodeAdmin/features/AdminRoles')
    ),
    isRoutePrivate: true
  },
  {
    path: routes.Identities,
    component: lazy(
      () => import('src/appv2/features/NodeAdmin/features/Identities')
    ),
    isRoutePrivate: true
  },
  {
    path: routes.MFA,
    exact: true,
    component: lazy(() => import('src/appv2/features/NodeAdmin/features/MFA')),
    isRoutePrivate: true
  },
  {
    path: routes.SSO,
    exact: true,
    component: lazy(() => import('src/appv2/features/NodeAdmin/features/SSO')),
    isRoutePrivate: true
  },
  {
    path: routes.NodeInfo,
    exact: true,
    component: lazy(
      () => import('src/appv2/features/NodeAdmin/features/NodeInfo')
    ),
    isRoutePrivate: true
  },
  {
    path: routes.AuditLog,
    exact: true,
    component: lazy(
      () => import('src/appv2/features/NodeAdmin/features/AuditLog')
    ),
    isRoutePrivate: true
  },
  {
    path: routes.UserProfile,
    component: lazy(
      () => import('src/appv2/features/NodeAdmin/features/UserProfile')
    ),
    isRoutePrivate: true
  }
];
