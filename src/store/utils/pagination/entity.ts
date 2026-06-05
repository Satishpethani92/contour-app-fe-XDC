import {
  Transformer,
  PaginationEntity,
  PaginationEntityState,
  PaginationParams
} from './type';

export const getPaginationEntity = <T, U>(
  raw?: T,
  ui?: Partial<U>,
  transformer?: Transformer<T, U>
) =>
  ({
    raw,
    ui: { ...(raw && transformer?.(raw)), ...ui }
  } as PaginationEntity<T, U>);

export const getInitialEntityState = <T, U>(): PaginationEntityState<T, U> => {
  return {
    ids: [],
    entities: {},
    meta: {
      size: 0,
      number: 0,
      totalPages: 0,
      totalElements: 0,
      numberOfElements: 0
    },
    params: {
      page: 0,
      size: 0,
      properties: undefined,
      direction: undefined
    }
  };
};

export const createInitialStateFactory = <T, U>() => {
  const getInitialState = (<V>(params?: PaginationParams<V>): any => {
    return Object.assign(getInitialEntityState(), { params });
  }) as {
    (): PaginationEntityState<T, U>;
    <V>(params: PaginationParams<V>): PaginationEntityState<T, U> & {
      params: PaginationParams<V>;
    };
  };

  return { getInitialState };
};
