import { createDraftSafeSelector, EntitySelectors } from '@reduxjs/toolkit';
import {
  PaginationEntitySelectors,
  PaginationEntityState,
  PaginationEntity
} from './type';

export const createSelectorsOperator = <T, U>(nativeGetSelectors: {
  (): EntitySelectors<PaginationEntity<T, U>, PaginationEntityState<T, U>>;
  <S>(selectState: (state: S) => PaginationEntityState<T, U>): EntitySelectors<
    PaginationEntity<T, U>,
    S
  >;
}) => {
  const getSelectors = ((
    selectState?: (state: any) => PaginationEntityState<T, U>
  ): PaginationEntitySelectors<T, U, any> => {
    const selectors = selectState
      ? nativeGetSelectors(selectState)
      : nativeGetSelectors();

    const selectMeta = (state: PaginationEntityState<T, U>) => state.meta;

    const selectParams = (state: PaginationEntityState<T, U>) => state.params;

    const selectByIdUi = createDraftSafeSelector(
      selectors.selectById,
      entity => entity?.ui
    );

    const selectAllUi = createDraftSafeSelector(selectors.selectAll, entities =>
      entities.map(entity => entity.ui)
    );

    const selectByIdRaw = createDraftSafeSelector(
      selectors.selectById,
      entity => entity?.raw
    );

    const selectAllRaw = createDraftSafeSelector(
      selectors.selectAll,
      entities => entities.map(entity => entity.raw)
    );

    if (!selectState) {
      return {
        ...selectors,
        selectMeta,
        selectParams,
        selectByIdUi,
        selectAllUi,
        selectByIdRaw,
        selectAllRaw
      };
    }

    return {
      ...selectors,
      selectMeta: createDraftSafeSelector(selectState, selectMeta),
      selectParams: createDraftSafeSelector(selectState, selectParams),
      selectByIdUi,
      selectAllUi,
      selectByIdRaw,
      selectAllRaw
    };
  }) as {
    (): PaginationEntitySelectors<T, U, PaginationEntityState<T, U>>;
    <S>(
      selectState: (state: S) => PaginationEntityState<T, U>
    ): PaginationEntitySelectors<T, U, S>;
  };

  return { getSelectors };
};
