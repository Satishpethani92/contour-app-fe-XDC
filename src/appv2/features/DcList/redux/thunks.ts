import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  IdentitySliceState,
  cordaVersionMapSelector,
  currentIdentitySelector
} from 'src/appv2/modules/identity';
import {
  dcToRow,
  dcVersion
} from 'src/appv2/features/DcList/utils/dcListUtils';
import { getLocAggregated } from 'src/appv2/services';
import {
  DC_LIST_IDENTIFIER,
  setDcListIsLoading,
  setDcListError,
  setDcListResponse,
  setDcListAllResponse
} from './dcListSlice';
import { ProductType } from 'src/types';
import { userStateSelector } from 'src/appv2/modules/user';
import { UserSliceState } from 'src/appv2/modules/user/common';

type FetchDcListParams = {
  size?: number;
  currentPage: number;
  searchTerm: string;
  type: ProductType;
  t: (key: string) => string;
};

export const fetchDcList = createAsyncThunk<void, FetchDcListParams>(
  `${DC_LIST_IDENTIFIER}/fetchDcList`,
  async ({ currentPage, searchTerm, type, t }, { dispatch, getState }) => {
    const state = getState() as IdentitySliceState;
    const { currentUser } = userStateSelector(getState() as any);
    dispatch(setDcListIsLoading(true));
    dispatch(setDcListError(null));

    const currentIdentity = currentIdentitySelector(state);
    const cordaVersions = cordaVersionMapSelector(state);

    try {
      const result = await getLocAggregated({
        productAccess: type,
        page: currentPage,
        keyword: searchTerm || undefined
      });
      dispatch(
        setDcListResponse({
          ...result,
          uicontent: Array.isArray(result.content)
            ? await Promise.all(
                result.content.map(dc =>
                  dcToRow(
                    dc,
                    true,
                    dcVersion(dc, currentIdentity, cordaVersions),
                    currentUser
                  )
                )
              )
            : []
        })
      );
    } catch (e) {
      console.error(e);
      dispatch(setDcListError(t('common.text.retryDataRetrieval')));
    } finally {
      dispatch(setDcListIsLoading(false));
    }
  }
);

export const fetchDcListAll = createAsyncThunk<void, FetchDcListParams>(
  `${DC_LIST_IDENTIFIER}/fetchDcList`,
  async (
    { size, currentPage, searchTerm, type, t },
    { dispatch, getState }
  ) => {
    const state = getState() as IdentitySliceState;
    const { currentUser } = userStateSelector(getState() as UserSliceState);
    dispatch(setDcListIsLoading(true));
    dispatch(setDcListError(null));

    const currentIdentity = currentIdentitySelector(state);
    const cordaVersions = cordaVersionMapSelector(state);

    try {
      const result = await getLocAggregated({
        size,
        productAccess: type,
        page: currentPage,
        keyword: searchTerm || undefined
      });
      dispatch(
        setDcListAllResponse({
          ...result,
          uicontent: Array.isArray(result.content)
            ? await Promise.all(
                result.content.map(dc =>
                  dcToRow(
                    dc,
                    true,
                    dcVersion(dc, currentIdentity, cordaVersions),
                    currentUser
                  )
                )
              )
            : []
        })
      );
    } catch (e) {
      console.error(e);
      dispatch(setDcListError(t('common.text.retryDataRetrieval')));
    } finally {
      dispatch(setDcListIsLoading(false));
    }
  }
);
