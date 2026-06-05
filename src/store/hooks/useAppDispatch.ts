/* eslint-disable @typescript-eslint/ban-ts-comment */
import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { AnyAction, AsyncThunkAction, ThunkDispatch } from '@reduxjs/toolkit';
import { AppThunkAction } from 'src/store';
import useStateMounted from 'src/appv2/hooks/useStateMounted';

type UseAppDispatchOpts = {
  start?: boolean;
};

type UseAppDispatch = {
  // @ts-ignore
  <T, U, V = object>(action: AsyncThunkAction<T, U, V>): Promise<T> & {
    abort: (reason?: string) => void;
  };
  <T, U>(action: AppThunkAction<T, U>): T;
  <T extends AnyAction>(action: T): T;
};

type UseAppDispatchReturned = [
  UseAppDispatch,
  boolean,
  React.Dispatch<React.SetStateAction<boolean>>
];

/**
 * @description
 *
 * No need to use `useDispatch`.
 *
 * `useAppDispatch` will supports three actions type:
 * - Normal action with `AnyAction` type
 * - Thunk action with `AppThunkAction` type
 * - Thunk async action with `AsyncThunkAction` type
 *
 * For `AsyncThunkAction` dispatch will includes `Promise` and `abort` method to send cancel signal to thunk.
 *
 * @todo provides `createAppThunk` helper method to:
 * - Streamline thunk creation for all types of actions
 * - Listening to abort signal to cancel `axios` http request
 * - Prevents multiple same requests
 */
const useAppDispatch = ({
  start = false
}: UseAppDispatchOpts = {}): UseAppDispatchReturned => {
  const [pending, setPending] = useStateMounted(start);
  const localDispatch =
    useDispatch<ThunkDispatch<unknown, unknown, AnyAction>>();

  const dispatch = useCallback<UseAppDispatch>(
    // @ts-ignore argument not resolve from overload type
    action => {
      const localAction = localDispatch(action);

      if (typeof action === 'function') {
        setPending(true);

        // Handle native promise
        if (typeof localAction === 'object' && 'then' in localAction) {
          localAction.finally(() => {
            setPending(false);
          });
        } else {
          setPending(false);
        }

        // Handle async thunk promise
        if (typeof localAction === 'object' && 'unwrap' in localAction) {
          const promise = localAction.unwrap();
          return Object.assign(promise, { abort: localAction.abort });
        }
      }

      return localAction;
    },
    [localDispatch, setPending]
  );

  return [dispatch, pending, setPending];
};

export default useAppDispatch;
