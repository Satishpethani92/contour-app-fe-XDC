/* eslint-disable react-hooks/exhaustive-deps */

import React from 'react';
import { useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { generatePath, useHistory } from 'react-router-dom';
import {
  dcToRow,
  dcVersion
} from 'src/appv2/features/DcList/utils/dcListUtils';

import { pollTiming, usePolling } from 'src/appv2/utils/polling';
import { getLocAggregatedById } from 'src/appv2/services';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import { MainRoutes } from 'src/appv2/routes';
import { routes as templateRoutes } from 'src/appv2/features/LetterOfCredit/features/DocumentCredit/features/Templates/routes';
import { USER_TYPE } from '../../constant/User';
import withDCAccessCheck from '../../../app/hocs/withDCAccessCheck';
import { userService } from '../../../app/services';
import { updateContent } from './redux/dcListSlice';
import { pendingListIdsSelector, dcListStateSelector } from './redux/selector';
import { fetchDcList } from './redux/thunks';
import { useDcListType } from './hooks';
import DcListViewWithHomeLayout from './components/DcListView';
import {
  cordaVersionMapSelector,
  currentIdentitySelector
} from 'src/appv2/modules/identity';
import { HomeMenuProps } from 'src/appv2/components/Custom/HomeMenu';
import { MenuItem } from '@contour/ui-templates/components';
import { userCurrentSelector } from 'src/appv2/modules/user';

const DcList = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const type = useDcListType();
  const { isLoading, currentPage, searchTerm, error } =
    useSelector(dcListStateSelector);
  const currentIdentity = useSelector(currentIdentitySelector);
  const cordaVersions = useSelector(cordaVersionMapSelector);
  const pendingIds = useSelector(pendingListIdsSelector);
  const { t } = useTranslation();
  const [start, stop] = usePolling(pollTiming.AsyncPendingStatus);
  const [shouldDisableActions, bnoAlertMessage] = useBNOCacheAlert();
  const currentUser = useSelector(userCurrentSelector);

  const redirectToCreateDC = useCallback(() => {
    history.push({
      pathname: generatePath(MainRoutes.LETTER_OF_CREDIT, { id: undefined }),
      search: `?type=${type}`
    });
  }, [history, type]);

  const redirectToTemplates = useCallback(() => {
    history.push({
      pathname: generatePath(templateRoutes.AllTemplates),
      search: `?type=${type}`
    });
  }, [history, type]);

  const redirectToTransactions = useCallback(() => {
    history.push({
      pathname: generatePath(templateRoutes.Transactions),
      search: `?type=${type}`
    });
  }, [history, type]);

  const canCreateDc =
    userService.isMaker() && userService.userType === USER_TYPE.applicant;

  const createDCList: MenuItem[] = [
    { label: t('common.label.blankDC'), onClick: () => redirectToCreateDC() },
    {
      label: t('common.label.useTemplate'),
      onClick: () => redirectToTemplates()
    },
    {
      label: t('common.label.recentTransactions'),
      onClick: () => redirectToTransactions()
    }
  ];

  const fetchDcListCallback = useCallback(async () => {
    dispatch(fetchDcList({ t, type, currentPage, searchTerm }));
  }, [t, type, currentPage, searchTerm]);

  const homeMenuProps = useMemo<HomeMenuProps>(
    () => ({
      onChangeTab: ({ currentTab, nextTab }) => {
        const isSameTab = nextTab === currentTab;
        // user clickes on active tab, re-fetch DcList
        !isLoading && isSameTab && fetchDcListCallback();
      }
    }),
    [isLoading, fetchDcListCallback]
  );

  useEffect(() => {
    fetchDcListCallback();
  }, [fetchDcListCallback]);

  useEffect(() => {
    pendingIds.length
      ? start(async () => {
          const result = await Promise.all(
            pendingIds.map(id =>
              getLocAggregatedById({ id, productAccess: type })
            )
          );
          dispatch(
            updateContent({
              content: result,
              uicontent: await Promise.all(
                result.map(dc =>
                  dcToRow(
                    dc,
                    true,
                    dcVersion(dc, currentIdentity, cordaVersions),
                    currentUser
                  )
                )
              )
            })
          );
        })
      : stop();
  }, [pendingIds.length]);

  return (
    <DcListViewWithHomeLayout
      createDCList={createDCList}
      alertMessage={bnoAlertMessage}
      disabled={shouldDisableActions}
      isCreateDcAllowed={canCreateDc}
      onTemplates={redirectToTemplates}
      dcListType={type}
      error={error}
      onReload={fetchDcListCallback}
      homeMenuProps={homeMenuProps}
    />
  );
};

export default withDCAccessCheck()(DcList);
