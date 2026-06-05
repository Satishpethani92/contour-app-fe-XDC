import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { matchPath, useLocation } from 'react-router-dom';
import { useAppDispatch } from 'src/store';
import { routes as dashbboardRoutes } from '../features/Dashboard/routes';
import { routes as dpRoutes } from '../features/DemandPresentation/routes';
import { routes as dcRoutes } from '../features/DocumentCredit/routes';
import {
  getSavedPresentationDraft,
  isReadySelector,
  locEntityIdSelector
} from '../redux';

export default () => {
  const { pathname } = useLocation();
  const [dispatch, pending] = useAppDispatch();
  const locId = useSelector(locEntityIdSelector);
  const isLocReady = useSelector(isReadySelector);

  const isAllowedToFetchSavedLocPresentationDraft = useMemo(
    () =>
      Object.values([
        dashbboardRoutes.Overview,
        dpRoutes.Create,
        dcRoutes.DocumentCreditLatest
      ]).find(route => matchPath(pathname, { path: route, exact: true })),
    [pathname]
  );

  useEffect(() => {
    if (isAllowedToFetchSavedLocPresentationDraft && locId && isLocReady) {
      dispatch(getSavedPresentationDraft(locId));
    }
  }, [isAllowedToFetchSavedLocPresentationDraft, dispatch, locId, isLocReady]);

  return pending;
};
