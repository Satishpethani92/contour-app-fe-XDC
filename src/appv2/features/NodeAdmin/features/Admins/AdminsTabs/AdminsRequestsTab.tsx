import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { OneLoader } from '@contour/ui-templates';
import { PanelWithTitle } from 'src/appv2/components/Panel';
import { useAppDispatch } from 'src/store';
import RequestsTable from '../components/RequestsTable';
import { useAppI18nContext } from '../i18n';
import {
  fetchAdminUserRequestsReceived,
  fetchAdminUserRequestsSent,
  receivedRequestsSelector,
  sentRequestsSelector
} from '../redux';

const AdminsRequestsTab = () => {
  const mt = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const receivedRequests = useSelector(receivedRequestsSelector);
  const sentRequests = useSelector(sentRequestsSelector);

  useEffect(() => {
    dispatch(fetchAdminUserRequestsReceived());
    dispatch(fetchAdminUserRequestsSent());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <OneLoader full loading={pending}>
      <PanelWithTitle title={mt('receivedRequests')}>
        <RequestsTable data={receivedRequests} />
      </PanelWithTitle>
      <PanelWithTitle title={mt('sentRequests')} divider>
        <RequestsTable data={sentRequests} />
      </PanelWithTitle>
    </OneLoader>
  );
};

export default AdminsRequestsTab;
