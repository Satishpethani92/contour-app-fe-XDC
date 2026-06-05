/* eslint-disable @typescript-eslint/ban-ts-comment */
import { isDraft, PayloadAction, Update } from '@reduxjs/toolkit';
import { objectKeys } from 'src/appv2/utils/object';
import { getPaginationEntity } from './entity';
import {
  PaginationEntity,
  PaginationEntityState,
  PaginationPayload,
  Transformer
} from './type';

const isPayloadActionArgument = <T>(
  myArg: T | PayloadAction<T>
): myArg is PayloadAction<T> =>
  typeof (myArg as any).type === 'string' &&
  objectKeys(myArg as any).every(
    key => ['type', 'payload', 'error', 'meta'].indexOf(key as string) > -1
  );

export const createTransformStateOperator = <
  T,
  U,
  R,
  S extends PaginationEntityState<T, U>
>(
  operator: (state: S, arg: R) => S,
  transformer?: Transformer<T, U>
) => {
  return (
    state: S,
    arg: T | Update<PaginationEntity<T, U>> | PaginationPayload<T> | any
  ): S => {
    let mutatedArg;

    /** @todo need better approach to handle different arguments */
    if ('content' in arg) {
      const { content, ...restArg } = arg;

      mutatedArg = content.map((item: T) =>
        getPaginationEntity(item, undefined, transformer)
      );

      state.meta = { ...state.meta, ...restArg };
    } else if ('changes' in arg) {
      const { id, changes } = arg;
      const entity = state.entities[id];

      mutatedArg = {
        id,
        changes: getPaginationEntity(
          { ...entity?.raw, ...changes.raw },
          { ...entity?.ui, ...changes.ui }
        )
      };
    } else {
      mutatedArg = getPaginationEntity(arg, undefined, transformer);
    }

    // @ts-ignore: fix mutatedArg type.
    return operator(state, mutatedArg);
  };
};

export const createStateOperator = <T, U, V>(
  mutator: (
    arg: V | PayloadAction<V>,
    state: PaginationEntityState<T, U>
  ) => void
) => {
  const operation = <S extends PaginationEntityState<T, U>>(
    state: S,
    arg: V | PayloadAction<V>
  ): S => {
    const runMutator = (draft: PaginationEntityState<T, U>) => {
      if (isPayloadActionArgument(arg)) {
        mutator(arg.payload, draft);
      } else {
        mutator(arg, draft);
      }
    };

    if (isDraft(state)) {
      runMutator(state);
      return state;
    } else {
      // @ts-ignore
      return createNextState(state, runMutator);
    }
  };

  return operation;
};
