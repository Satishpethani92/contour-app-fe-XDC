import React from 'react';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import {
  IDENTIFIER as LOCIDENTIFIER,
  fetchLocById,
  locEntityIdSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { pollTiming, usePolling } from 'src/appv2/utils/polling';
import {
  hasPendingWorkflowSelector,
  initialiseDashboardFromLoc
} from 'src/appv2/features/LetterOfCredit/features/Dashboard/redux';
import { translations, AppI18nProvider } from './i18n';
import OverviewMain from './OverviewMain';
import { useDcListType } from 'src/appv2/features/DcList/hooks';

const OverviewConnected = () => {
  const id = useSelector(locEntityIdSelector);
  const hasPendingWorkflow = useSelector(hasPendingWorkflowSelector);
  const [dispatch] = useAppDispatch();
  const [start, stop] = usePolling(pollTiming.AsyncPendingStatus);
  const productAccess = useDcListType();

  // Sync Dashboard state when Overview becomes visible
  useEffect(() => {
    console.log('[Overview] Syncing Dashboard state from LetterOfCredit');
    const result = dispatch(initialiseDashboardFromLoc());
    console.log('[Overview] Sync result:', result);
  }, [dispatch]);

  useEffect(() => {
    hasPendingWorkflow && id
      ? start(() => {
          dispatch(fetchLocById({ id, productAccess })).then(() => {
            // Sync the state from LetterOfCredit
            dispatch(initialiseDashboardFromLoc());
          });
        })
      : stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, hasPendingWorkflow]);

  return <OverviewMain />;
};

export default () => (
  <AppI18nProvider
    namespace={'overview'}
    fallbackNs={[LOCIDENTIFIER]}
    resources={translations}
  >
    <OverviewConnected />
  </AppI18nProvider>
);
