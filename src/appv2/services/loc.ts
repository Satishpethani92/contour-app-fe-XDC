import { makeUrlBuilder } from 'src/appv2/utils/url';
import {
  LOCApplicationAggregated,
  DataWrapper,
  LOCState,
  TotalAmountDrawnState,
  UniqueIdentifier,
  WorkflowResultPayload,
  LOCApplicationStatePost,
  ActivityLogResponse,
  PaginationResponse,
  LOCApplicationState,
  PaginationRequest,
  ProductType,
  BNOCordappVersion
} from 'src/types';
import { FetchLocByIdParams } from '../features/LetterOfCredit/redux';
import { locStateLcVerion } from '../utils/api/locState';
import http from './http';

const locUrl = makeUrlBuilder`/loc${'part1'}${'part2'}${'part3'}`;
const locConfirmationUrl = makeUrlBuilder`/loc${'id'}/confirmation${'type'}`;

// @todo API returns inconsistent `locList` order.
// default in ASC, cancelled loc in DESC.
const locAggregatedSortedLocList = (
  locAggregated: LOCApplicationAggregated
): LOCApplicationAggregated => ({
  ...locAggregated,
  locList: (locAggregated.locList ?? []).sort(
    (loc1, loc2) =>
      (locStateLcVerion(loc1) ?? 0) - (locStateLcVerion(loc2) ?? 0)
  )
});

export const getLocAggregated = (
  params?: PaginationRequest<{ productAccess: ProductType; keyword: string }>
) => {
  return http
    .get<PaginationResponse<LOCApplicationAggregated>>(
      locUrl({ part1: '/alltypes' }),
      { params: { size: 20, ...params } }
    )
    .then(response => ({
      ...response,
      content: (response.content ?? []).map(locAggregatedSortedLocList)
    }));
};

export const getLocAggregatedById = ({
  id,
  productAccess
}: FetchLocByIdParams) => {
  return http
    .get<LOCApplicationAggregated>(
      locUrl({
        part1: '/appLinId',
        part2: `/${id}`,
        part3: '/alltypes'
      }),
      { params: { productAccess } }
    )
    .then(locAggregatedSortedLocList);
};

/**
 * @desctiption
 * `andOrDraft/history` is not optimised,
 * avoid using this api unless no choice.
 */
export const getLocWithDraftHistory = (id: string) =>
  http.get<PaginationResponse<DataWrapper<LOCState>>>(
    locUrl({ part1: '/andOrDraft', part2: `/${id}`, part3: '/history' })
  );

export const getLocLatestById = (id: string) => {
  return http.get<DataWrapper<LOCState>>(
    locUrl({ part1: '/appLinId', part2: `/${id}`, part3: '/latest' })
  );
};

export const getLocTotalAmountDrawnById = (id: string) => {
  return http.get<TotalAmountDrawnState>(
    locUrl({
      part1: '/appLinId',
      part2: `/${id}`,
      part3: '/latestTotalAmountDrawn'
    })
  );
};

export const getLocArchivePdf = (id: string) => {
  return http.get(
    locUrl({ part1: '/appLinId', part2: `/${id}`, part3: '/export/archive' }),
    {
      responseType: 'blob'
    }
  );
};

export const getLocArchiveWord = (id: string) => {
  return http.get(
    locUrl({ part1: '/appLinId', part2: `/${id}`, part3: '/export/word' }),
    {
      responseType: 'blob'
    }
  );
};

export const getLocCancellation = (appLinId: string) =>
  http.get<UniqueIdentifier>(
    locUrl({
      part1: '/canCancel',
      part2: `/${appLinId}`
    })
  );

export const cancelLoc = (threadId: string, payload: LOCApplicationStatePost) =>
  http.put<WorkflowResultPayload>(
    locUrl({
      part1: '/cancel',
      part2: `/${threadId}`
    }),
    { data: payload }
  );

export const requestLocConfirmation = (
  id: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locConfirmationUrl({
      id: `/${id}`,
      type: '/request'
    }),
    { data: payload }
  );

export const approveLocConfirmation = (
  id: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locConfirmationUrl({
      id: `/${id}`,
      type: '/approve'
    }),
    { data: payload }
  );

export const rejectLocConfirmation = (
  id: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locConfirmationUrl({
      id: `/${id}`,
      type: '/reject'
    }),
    { data: payload }
  );

export const getLatestDCActivityLog = (id: string) => {
  return http.get<ActivityLogResponse[]>(
    locUrl({
      part1: '/appLinId',
      part2: `/${id}`,
      part3: '/history/entries/latest'
    })
  );
};

export const getOriginalDCActivityLog = (id: string) => {
  return http.get<ActivityLogResponse[]>(
    locUrl({
      part1: '/appLinId',
      part2: `/${id}`,
      part3: '/history/entries/original'
    })
  );
};

export const getRecentDcs = (): Promise<DataWrapper<LOCApplicationState>[]> =>
  http
    .get<PaginationResponse<DataWrapper<LOCApplicationState>>>(
      locUrl({ part1: '/lastApproved' })
    )
    .then(res => res.content);

export const getProductDesignatedVersion = (): Promise<BNOCordappVersion> => {
  return http.get('/bn/products/all/designated-version');
};
