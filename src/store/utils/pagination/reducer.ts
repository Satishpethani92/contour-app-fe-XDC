/* eslint-disable @typescript-eslint/ban-ts-comment */
import { ActionReducerMapBuilder } from '@reduxjs/toolkit';
import {
  PaginationEntityState,
  PaginationEntityStateAdapter,
  PaginationThunk
} from './type';

export const createReducersFactory = <T, U>(
  operators: PaginationEntityStateAdapter<T, U, PaginationEntityState<T, U>>
) => {
  const getReducersBuilder = <S>(
    builder: ActionReducerMapBuilder<S>,
    thunk: PaginationThunk<T, any>,
    stateKey: keyof S
  ) =>
    builder
      .addCase(thunk.page.pending, (state, { meta }) => {
        // @ts-ignore fix stateKey index state
        operators.setParams(state[stateKey], meta.arg ?? {});
      })
      .addCase(thunk.page.fulfilled, (state, { payload }) => {
        // @ts-ignore fix stateKey index state
        operators.setAll(state[stateKey], payload);
      });

  return { getReducersBuilder };
};
