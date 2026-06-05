import { createSelector } from '@reduxjs/toolkit';
import { hasPendingAsyncState } from 'src/appv2/utils/api/asyncWorkflow';
import { FullAsyncWorkflowStatusSummary } from 'src/types';

type DcListState = {
  dcList: {
    isLoading: boolean;
    currentPage: number;
    searchTerm: string;
    error: string;
    list: {
      asyncWorkflowStatus: FullAsyncWorkflowStatusSummary;
      uuid: string;
    }[];
  };
};

export const dcListStateSelector = (state: DcListState) => state.dcList;

export const dcListListSelector = (state: DcListState) => state.dcList.list;

export const pendingListIdsSelector = createSelector(dcListListSelector, list =>
  list
    .filter(({ asyncWorkflowStatus }) =>
      hasPendingAsyncState(asyncWorkflowStatus)
    )
    .map(({ uuid }) => uuid)
);
