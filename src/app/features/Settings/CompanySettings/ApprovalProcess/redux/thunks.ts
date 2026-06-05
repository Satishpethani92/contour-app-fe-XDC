import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  APPROVAL_PROCESS_IDENTIFIER,
  setApListIsLoading,
  setApListError,
  setApListResponse,
  setDefaultApListResponse,
  setUnassignedRange,
  setPendingApListResponse
} from './approvalProcessSlice';
import { ProductType } from 'src/types';
import { httpService } from 'src/app/services';
import { Approval_Process_status } from '../../constants';
type FetchApListParams = {
  currency: string;
  productAccessType: ProductType;
  t: (key: string) => string;
};
type FetchUnassignedRangeParams = {
  currency: string;
  productAccessType: ProductType;
  t: (key: string) => string;
};

export const fetchApList = createAsyncThunk<void, FetchApListParams>(
  `${APPROVAL_PROCESS_IDENTIFIER}/fetchApList`,
  async ({ productAccessType, currency, t }, { dispatch }) => {
    dispatch(setApListIsLoading(true));
    dispatch(setApListError(null));
    try {
      const response = await httpService.getAPList({
        productAccess: productAccessType,
        currencyCode: currency
      });

      const result = response.filter(
        (ap: any) =>
          ap.productAccess === productAccessType &&
          !ap.default &&
          (ap.status === Approval_Process_status.Created ||
            ap.status === Approval_Process_status.Deleted)
      );
      const pendingApList = response.filter(
        (ap: any) =>
          ap.productAccess === productAccessType &&
          (ap.status === Approval_Process_status.PendingCreation ||
            ap.status === Approval_Process_status.PendingDeletion)
      );
      dispatch(
        setApListResponse({
          ApList: result.length > 0 ? result : []
        })
      );
      dispatch(
        setPendingApListResponse({
          pendingApListState: pendingApList.length > 0 ? pendingApList : []
        })
      );
      const defaultResult = await httpService.getAPList({
        productAccess: productAccessType,
        currencyCode: 'ALL'
      });
      dispatch(setDefaultApListResponse({ ApList: defaultResult }));
    } catch (e) {
      console.error(e);
      dispatch(setApListError(t('common.text.retryDataRetrieval')));
    } finally {
      dispatch(setApListIsLoading(false));
    }
  }
);

export const fetchUnassignedRange = createAsyncThunk<
  void,
  FetchUnassignedRangeParams
>(
  `${APPROVAL_PROCESS_IDENTIFIER}/unassignedRange`,
  async ({ productAccessType, currency, t }, { dispatch }) => {
    try {
      const result = await httpService.UnassignedRange({
        type: productAccessType,
        currencyCode: currency
      });
      dispatch(
        setUnassignedRange({
          unassignedRange: result
        })
      );
    } catch (e) {
      console.error(e);
      dispatch(setApListError(t('common.text.retryDataRetrieval')));
    } finally {
      dispatch(setApListIsLoading(false));
    }
  }
);
