/* eslint-disable @typescript-eslint/ban-ts-comment */
import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  Nullable,
  PaginationRequest,
  PaginationRequestParamDirection,
  PaginationResponse
} from 'src/types';
import { PaginationEntitySelectors, PaginationThunk } from './type';

let internalId = 0;

export const createAsyncPaginationThunk = <T, U, S, V>(
  /** @todo force IDENTIFIER as argument */
  identifier: string,
  selectors: PaginationEntitySelectors<T, U, S>,
  service: (params: PaginationRequest<V>) => Promise<PaginationResponse<T>>,
  callback?: (response: PaginationResponse<T>) => PaginationResponse<T>
): PaginationThunk<T, V> => {
  let internalParams = {} as PaginationRequest<V>;

  const thunk = createAsyncThunk<
    PaginationResponse<T>,
    Nullable<PaginationRequest<V>>
  >(`${identifier}/pagination/${internalId++}`, (params, { getState }) => {
    // @ts-ignore define state type
    const stateParams = selectors.selectParams<V>(getState()[identifier]);

    internalParams = { ...stateParams, ...params };

    const promise = service(internalParams);

    return callback ? promise.then(callback) : promise;
  });

  return {
    page: thunk,
    next: () => thunk({ page: (internalParams.page ?? 0) + 1 } as any),
    previous: () => thunk({ page: (internalParams.page ?? 0) - 1 } as any),
    ascend: params =>
      thunk({
        ...params,
        direction: PaginationRequestParamDirection.Asc
      } as any),
    descend: params =>
      thunk({
        ...params,
        direction: PaginationRequestParamDirection.Desc
      } as any)
  };
};
