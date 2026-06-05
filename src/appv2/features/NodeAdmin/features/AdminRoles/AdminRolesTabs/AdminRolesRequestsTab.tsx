import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { OneLoader } from '@contour/ui-templates';
import { PanelWithTitle } from 'src/appv2/components/Panel';
import { useAppDispatch } from 'src/store';
import RequestsTable from '../components/RequestsTable';
import { useAppI18nContext } from '../i18n';
import {
  fetchAdminRoleRequests,
  receivedRequestsSelector,
  sentRequestsSelector
} from '../redux';

const AdminRolesRequestsTab = () => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const receivedRequests = useSelector(receivedRequestsSelector);
  const sentRequests = useSelector(sentRequestsSelector);

  useEffect(() => {
    dispatch(fetchAdminRoleRequests());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <OneLoader full loading={pending}>
      <PanelWithTitle title={t('requestsReceived')}>
        <RequestsTable data={receivedRequests} />
      </PanelWithTitle>
      <PanelWithTitle title={t('requestsSent')} divider>
        <RequestsTable data={sentRequests} />
      </PanelWithTitle>
    </OneLoader>
  );
};

export default AdminRolesRequestsTab;
