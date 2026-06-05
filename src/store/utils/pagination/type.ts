/* eslint-disable @typescript-eslint/ban-types */
import {
  ActionReducerMapBuilder,
  AsyncThunk,
  AsyncThunkAction,
  EntityAdapter,
  EntityState
} from '@reduxjs/toolkit';
import {
  EntityId,
  EntitySelectors,
  PreventAny,
  Update
} from '@reduxjs/toolkit/dist/entities/models';
import { Nullable, PaginationRequest, PaginationResponse } from 'src/types';

export type Transformer<T, U> = (raw: T) => U;

export type PaginationThunk<T, U> = {
  page: AsyncThunk<PaginationResponse<T>, Nullable<PaginationRequest<U>>, {}>;
  next: () => AsyncThunkAction<
    PaginationResponse<T>,
    Nullable<PaginationRequest<U>>,
    {}
  >;
  previous: () => AsyncThunkAction<
    PaginationResponse<T>,
    Nullable<PaginationRequest<U>>,
    {}
  >;
  ascend: (
    params?: PaginationRequest<U>
  ) => AsyncThunkAction<
    PaginationResponse<T>,
    Nullable<PaginationRequest<U>>,
    {}
  >;
  descend: (
    params?: PaginationRequest<U>
  ) => AsyncThunkAction<
    PaginationResponse<T>,
    Nullable<PaginationRequest<U>>,
    {}
  >;
};

export type PaginationEntity<T, U> = {
  raw: T;
  ui: U;
};

export type PaginationPayload<T> = PaginationResponse<T>;

export type PaginationParams<T> = PaginationRequest<T>;

export type PaginationMeta = Pick<
  PaginationPayload<unknown>,
  'size' | 'number' | 'numberOfElements' | 'totalElements' | 'totalPages'
>;

export type PaginationEntityState<T, U> = EntityState<
  PaginationEntity<T, U>
> & {
  meta: PaginationMeta;
  params: PaginationParams<unknown>;
};

export type PaginationEntitySelectors<T, U, V> = EntitySelectors<
  PaginationEntity<T, U>,
  V
> & {
  selectByIdUi: (
    state: V,
    id: EntityId
  ) => PaginationEntity<T, U>['ui'] | undefined;
  selectAllUi: (state: V) => PaginationEntity<T, U>['ui'][];
  selectByIdRaw: (
    state: V,
    id: EntityId
  ) => PaginationEntity<T, U>['raw'] | undefined;
  selectAllRaw: (state: V) => PaginationEntity<T, U>['raw'][];
  selectMeta: (state: V) => PaginationMeta;
  selectParams: <W>(state: V) => PaginationParams<W>;
};

export type PaginationEntityStateAdapter<T, U, V> = {
  setOne: (state: PreventAny<V, PaginationEntity<T, U>>, entity: T) => V;
  setAll: (
    state: PreventAny<V, PaginationEntity<T, U>>,
    entities: PaginationPayload<T>
  ) => V;
  updateOne: (
    state: PreventAny<V, PaginationEntity<T, U>>,
    update: Update<PaginationEntity<T, U>>
  ) => V;
  removeOne: (state: PreventAny<V, PaginationEntity<T, U>>, key: EntityId) => V;
  removeAll: (state: PreventAny<V, PaginationEntity<T, U>>) => V;
  setParams: (
    state: PreventAny<V, PaginationEntity<T, U>>,
    params: PaginationParams<unknown>
  ) => V;
};

export type PaginationEntityAdapter<
  T,
  U,
  E = PaginationEntity<T, U>,
  S = PaginationEntityState<T, U>
> = Pick<EntityAdapter<E>, 'selectId' | 'sortComparer'> &
  PaginationEntityStateAdapter<T, U, S> & {
    getInitialState: {
      (): S;
      <O extends object>(state: O): S & O;
    };
    getSelectors: {
      (): PaginationEntitySelectors<T, U, S>;
      <V>(selectState: (state: V) => S): PaginationEntitySelectors<T, U, V>;
    };
    getReducersBuilder: <V>(
      builder: ActionReducerMapBuilder<V>,
      thunk: PaginationThunk<T, any>,
      stateKey: keyof V
    ) => ActionReducerMapBuilder<V>;
    buildEntity: (raw?: T, ui?: Partial<U>) => PaginationEntity<T, U>;
  };
