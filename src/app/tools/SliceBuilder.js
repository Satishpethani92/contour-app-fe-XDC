/**
 * actions and reducer builder
 */

import React from 'react';

/**
 * Given a action type, create an action creator
 */
const createActionCreator = (type, prefix) => payload => ({
  type: prefix ? `${prefix}/${type}` : type,
  payload
});

/**
 * Given config with a reducer map (key: action type, value: reducer),
 * create a map of action creators with
 * key: action type
 * value: action creator
 */
const createActionCreators = config => {
  const { prefix, reducerMap } = config;
  return Object.keys(reducerMap).reduce((acc, actionType) => {
    acc[actionType] = createActionCreator(actionType, prefix);
    return acc;
  }, {});
};

/**
 * Create a reducer given a config: {prefix, reducerMap},
 * if received action type is not defined in the reducer map,
 * existing state is returned
 */
const createReducer = config => {
  const { prefix, reducerMap } = config;
  let reducer = reducerMap;
  if (prefix) {
    reducer = Object.keys(reducerMap).reduce((acc, type) => {
      acc[`${prefix}/${type}`] = reducerMap[type];
      return acc;
    }, {});
  }

  return (state, action) => {
    if (reducer[action.type]) {
      return reducer[action.type](state, action);
    } else {
      return state;
    }
  };
};

export const combineReducers = reducerMap => (state, action) => {
  let hasChanged = false;
  const nextState = {};
  Object.keys(reducerMap).forEach(key => {
    const reducer = reducerMap[key];
    const prevStateValue = state[key];
    const nextStateValue = reducer(prevStateValue, action);
    hasChanged = hasChanged || nextStateValue !== prevStateValue;
    nextState[key] = nextStateValue;
  });
  return hasChanged ? nextState : state;
};

export const createSlice = config => {
  const actions = createActionCreators(config);
  const reducer = createReducer(config);

  return { actions, reducer };
};

export const withSlice = (Context, useSliceFn) => Component => {
  return function ReduxSlice(props) {
    const [state, actions] = useSliceFn();
    return (
      <Context.Provider value={{ state, actions }}>
        <Component {...props} />
      </Context.Provider>
    );
  };
};
