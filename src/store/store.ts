import { createStore } from 'redux-dynamic-modules';
import { getDefaultMiddleware } from '@reduxjs/toolkit';
import rootReducer from './rootReducer';

const configureAppStore = (initialState = {}) => {
  // TODO: not recommend to bypass check on some form state, to be remove.
  const rtkMiddlewares = getDefaultMiddleware({
    immutableCheck: {
      ignoredPaths: [
        /**
         * File.lastModifiedDate is never equal to itself. This is to avoid blank page error.
         * can be removed if LcForm becomes serializable
         */
        'form.current.attachments'
      ]
    },
    serializableCheck: {
      ignoredPaths: [
        /**
         * not encouraged, because it's not supposed to put Date and File unserializable object into store
         * can be removed if LcForm becomes serializable
         */
        'form.current',
        'form.previous',
        'DPForm.formdata'
      ]
    }
  });

  // Parse "@reduxjs/toolkit" middlewares to "redux-dynamic-modules" extensions.
  const extensions = rtkMiddlewares.map(middleware => ({
    middleware: [middleware]
  }));

  const store = createStore(
    {
      initialState,
      extensions
    },
    // Initialise "app" reducers.
    // TODO: to be remove.
    {
      id: 'deprecated',
      reducerMap: rootReducer
    }
  );

  return store;
};

const store = configureAppStore();

export default store;
