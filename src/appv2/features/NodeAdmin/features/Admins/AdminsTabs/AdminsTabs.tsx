import React from 'react';
import { useSelector } from 'react-redux';
import { nodeAdminUserRequestsSelector } from 'src/appv2/modules/notifications';
import MainTwoColumnLayout from 'src/appv2/layouts/MainTwoColumnLayout';
import Tabs from 'src/appv2/components/Tabs';
import { useAppI18nContext } from '../i18n';
import { routesHash } from '../routes';
import AdminAddUser from './AdminAddUser';
import AdminsHero from './AdminsHero';
import AdminsUsersTab from './AdminsUsersTab';
import AdminsRequestsTab from './AdminsRequestsTab';

const AdminsTabs = () => {
  const mt = useAppI18nContext();
  const pendingRequests = useSelector(nodeAdminUserRequestsSelector);

  return (
    <MainTwoColumnLayout title={mt('title')} action={<AdminAddUser />}>
      <AdminsHero />
      <Tabs
        items={[
          {
            index: routesHash.RootUsers,
            title: mt('users'),
            content: <AdminsUsersTab />
          },
          {
            index: routesHash.RootRequests,
            title: mt('requests'),
            content: <AdminsRequestsTab />,
            badge: pendingRequests
          }
        ]}
      />
    </MainTwoColumnLayout>
  );
};

export default AdminsTabs;
