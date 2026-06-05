import { useCallback, useEffect, useReducer, useState } from 'react';

import { createSlice } from '../tools/SliceBuilder';

/**
 * promise actions and reducer
 */
const initialState = {
  isLoading: true,
  error: undefined,
  data: undefined
};

const { actions, reducer } = createSlice({
  reducerMap: {
    initialize() {
      return {
        isLoading: true,
        error: undefined,
        data: undefined
      };
    },
    promiseSuccess(state, { payload: data }) {
      return {
        isLoading: false,
        error: undefined,
        data
      };
    },
    promiseFailure(state, { payload: error }) {
      return {
        isLoading: false,
        error,
        data: undefined
      };
    }
  }
});

const { initialize, promiseSuccess, promiseFailure } = actions;

/**
 * Promise hook
 */
export const usePromise = (initialPromise = async () => {}) => {
  const [promise, setPromise] = useState(() => initialPromise);
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    let didCancel = false;

    const runPromise = async () => {
      dispatch(initialize());
      try {
        const result = await promise();
        if (!didCancel) {
          dispatch(promiseSuccess(result));
        }
      } catch (error) {
        if (!didCancel) {
          dispatch(promiseFailure(error));
        }
      }
    };

    runPromise();

    return () => {
      didCancel = true;
    };
  }, [promise]);

  const run = useCallback(p => setPromise(() => p), []);

  return [state, run];
};
