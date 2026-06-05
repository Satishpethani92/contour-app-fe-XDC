import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { OneNavigation } from '@contour/ui-templates';
import useNavigation from 'src/appv2/hooks/useNavigation';
import { routes } from './routes';
import { useAppI18nContext } from './i18n';
import { dashboardNavsSelector } from './redux';

const NodeAdminNavigation = () => {
  const t = useAppI18nContext();
  const defaultNavs = useMemo(
    () => [
      {
        label: t('admins'),
        route: routes.Admins,
        divider: t('administration')
      },
      {
        label: t('adminRoles'),
        route: routes.AdminRoles
      },
      {
        label: t('identities'),
        route: routes.Identities
      },
      {
        label: t('mfa'),
        route: routes.MFA,
        divider: t('securityAndLogin')
      },
      {
        label: t('sso'),
        route: routes.SSO
      },
      {
        label: t('auditLog'),
        route: routes.AuditLog,
        divider: t('systemSupport')
      },
      {
        label: t('nodeInfo'),
        route: routes.NodeInfo
      }
    ],
    [t]
  );
  const dashboardNavs = useSelector(dashboardNavsSelector);
  const navItems = useNavigation({
    navs: dashboardNavs ?? defaultNavs
  });

  return <OneNavigation items={navItems} />;
};

export default NodeAdminNavigation;
