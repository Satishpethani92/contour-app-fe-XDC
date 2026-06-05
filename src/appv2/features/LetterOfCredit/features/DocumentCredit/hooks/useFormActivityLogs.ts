import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { matchPath, useLocation } from 'react-router-dom';
import { useAppDispatch } from 'src/store';
import {
  ActivityLogDraftHistoryActionLogUI,
  ActivityLogResponse,
  StateType
} from 'src/types';
import { loadActivityLogsForAmendViewForm } from '../features/DocumentCreditAmendView/redux';
import { loadActivityLogsForLatestDCForm } from '../features/DocumentCreditLatest/redux';
import { loadActivityLogsForDCView } from '../features/DocumentCreditView/redux';
import { formActivityLogsSelector } from '../redux';
import { routes } from '../routes';
import useLinearState from './useLinearState';

type UseFormActivityLogs = {
  statusTypeContext: string;
  activityLogs: ActivityLogResponse<ActivityLogDraftHistoryActionLogUI>[];
};

const ActivityLogService = {
  [routes.DocumentCreditView]: loadActivityLogsForDCView,
  [routes.DocumentCreditLatest]: loadActivityLogsForLatestDCForm,
  [routes.DocumentCreditAmendView]: loadActivityLogsForAmendViewForm
} as const;

export default (): UseFormActivityLogs => {
  const { pathname } = useLocation();
  const { linearState, linearId } = useLinearState();
  const activityLogs = useSelector(formActivityLogsSelector);

  const [dispatch] = useAppDispatch();

  const matchRoute = useMemo(
    () =>
      Object.keys(ActivityLogService).find(route =>
        matchPath(pathname, { path: route, exact: true })
      ),
    [pathname]
  );

  const loadActivityLogService = useMemo(
    () => matchRoute && ActivityLogService[matchRoute],
    [matchRoute]
  );

  useEffect(() => {
    linearId &&
      loadActivityLogService &&
      dispatch(loadActivityLogService(linearId));
  }, [loadActivityLogService, dispatch, linearId]);

  return useMemo(
    () => ({
      statusTypeContext:
        linearState?._type === StateType.LOCAmendmentState
          ? 'activityLog:amendmentStatus'
          : 'activityLog:DCStatus',
      activityLogs
    }),
    [activityLogs, linearState?._type]
  );
};
