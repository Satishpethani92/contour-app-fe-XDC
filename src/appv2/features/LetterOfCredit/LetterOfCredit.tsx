import React from 'react';
import { useEffect, useMemo } from 'react';
import { useHistory } from 'react-router-dom';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { useAppDispatch } from 'src/store';
import { routes } from '../Error';
import { useLocId, useRefreshRouteState } from './hooks';
import letterOfCreditModule, {
  fetchLocById,
  IDENTIFIER,
  refreshLocFromDclist,
  reset,
  setReady
} from './redux';
import Routes from './routes';
import { AppI18nProvider, translations } from './i18n';
import { useLocSavedPresentationDraft } from './hooks';
import { useDcListType } from 'src/appv2/features/DcList/hooks';

const LetterOfCredit = () => {
  const id = useLocId();
  const refresh = useRefreshRouteState();
  const [dispatch, pending, setPending] = useAppDispatch();
  const history = useHistory();
  const productAccess = useDcListType();
  const loadingLocSavedPresentationDraft = useLocSavedPresentationDraft();
  const isLoading = useMemo(
    () => pending || loadingLocSavedPresentationDraft,
    [loadingLocSavedPresentationDraft, pending]
  );

  useEffect(() => {
    if (id) {
      const thunk = refresh ? fetchLocById : refreshLocFromDclist;

      // @todo temporary solution to prevent double request due to refresh.
      // Implements thunk tracker to prevent duplicates thunk.
      if (!isLoading) {
        dispatch(thunk({ id, productAccess })).catch(() => {
          history.replace(routes.NotFound);
        });
      }
    } else {
      setPending(false);
      dispatch(setReady(true));
    }

    return () => {
      dispatch(reset());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh]);
  return <Routes />;
};

export default () => (
  <DynamicModuleLoader modules={[letterOfCreditModule]}>
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <LetterOfCredit />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
