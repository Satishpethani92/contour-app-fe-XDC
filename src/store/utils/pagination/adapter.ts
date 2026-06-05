import { Comparer, createEntityAdapter, IdSelector } from '@reduxjs/toolkit';
import {
  createInitialStateFactory,
  getInitialEntityState,
  getPaginationEntity
} from './entity';
import { createStateOperator, createTransformStateOperator } from './state';
import { createSelectorsOperator } from './selector';
import {
  PaginationEntity,
  PaginationEntityAdapter,
  PaginationParams,
  Transformer
} from './type';
import { createReducersFactory } from './reducer';

/** @todo abstract raw and ui entity model as separate adapter */
export const createPaginationAdapter = <T, U>(
  options: {
    selectId?: IdSelector<PaginationEntity<T, U>>;
    transformer?: Transformer<T, U>;
    sortComparer?: false | Comparer<PaginationEntity<T, U>>;
  } = {}
): PaginationEntityAdapter<T, U> => {
  const { transformer, ...entityAdapterOptions } = {
    selectId: (model: any) => model.raw.id,
    ...options
  };

  const adapter = createEntityAdapter(entityAdapterOptions);

  const { selectId, sortComparer } = adapter;

  const operators = {
    setOne: createTransformStateOperator(adapter.setOne, transformer),
    setAll: createTransformStateOperator(adapter.setAll, transformer),
    updateOne: createTransformStateOperator(adapter.updateOne, transformer),
    removeOne: adapter.removeOne,
    removeAll: createStateOperator<T, U, void>((_, state) => {
      const { meta, params } = getInitialEntityState();
      state.meta = meta;
      state.params = params;
      adapter.removeAll(state);
    }),
    setParams: createStateOperator<T, U, PaginationParams<unknown>>(
      (params, state) => {
        state.params = { ...state.params, ...params };
      }
    )
  };

  return {
    selectId,
    sortComparer,
    buildEntity: (raw, ui) => getPaginationEntity(raw, ui, transformer),
    ...createInitialStateFactory<T, U>(),
    ...createSelectorsOperator<T, U>(adapter.getSelectors),
    ...createReducersFactory<T, U>(operators),
    ...operators
  };
};
