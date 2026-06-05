import React from 'react';
import { useSelector } from 'react-redux';
import { Text } from '@contour/ui-templates/components';
import { nodeAdminUserRequestsSelector } from 'src/appv2/modules/notifications';
import MainTwoColumnLayout from 'src/appv2/layouts/MainTwoColumnLayout';
import Tabs from 'src/appv2/components/Tabs';
import { useAppI18nContext } from '../i18n';
import AdminRolessRolesTab from './AdminRolesRolesTab';
import AdminRolesRequestsTab from './AdminRolesRequestsTab';

const AdminRolesTabs = () => {
  const t = useAppI18nContext();
  const pendingRequests = useSelector(nodeAdminUserRequestsSelector);

  return (
    <MainTwoColumnLayout
      title={t('title')}
      subtitle={<Text>{t('description')}</Text>}
    >
      <Tabs
        items={[
          {
            index: 'roles',
            title: t('roles'),
            content: <AdminRolessRolesTab />
          },
          {
            index: 'requests',
            title: t('requests'),
            content: <AdminRolesRequestsTab />,
            badge: pendingRequests
          }
        ]}
      />
    </MainTwoColumnLayout>
  );
};

export default AdminRolesTabs;
