import { configureStore } from '@reduxjs/toolkit';
import { render } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import React from 'react';
import { Provider } from 'react-redux';
import { Route, Router, MemoryRouter } from 'react-router-dom';
import appReducer from 'src/appv2/modules/app/slice';
import userReducer from 'src/appv2/modules/user/slice';
import identityReducer from 'src/appv2/modules/identity/slice';
import rootReducer from '../../store/rootReducer';

const renderWithWrapper =
  (initialState, { route = '/', path = '/' } = {}) =>
  (ui, options) => {
    /** @description inject slices to suppress legacy tests errors */
    const store = configureStore({
      reducer: {
        ...rootReducer,
        app: appReducer,
        user: userReducer,
        identity: identityReducer
      },
      preloadedState: initialState
    });
    const history = createMemoryHistory({ initialEntries: [route] });
    const Wrapper = ({ children }) => (
      <>
        <Provider store={store}>
          <Router history={history}>
            <Route path={path}>{children}</Route>
          </Router>
        </Provider>
        <div id="overlap" />
      </>
    );

    return {
      ...render(ui, { wrapper: Wrapper, ...options }),
      history
    };
  };

export const renderWithReduxAndRouter = (
  ui,
  /** @description inject slices to suppress legacy tests errors */
  {
    initialState,
    store = configureStore({
      reducer: { ...rootReducer, app: appReducer, user: userReducer },
      preloadedState: initialState
    })
  } = {},
  { initialEntries = ['/'] } = {}
) => ({
  ...render(
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </Provider>
  ),
  store,
  // eslint-disable-next-line no-restricted-globals
  history
});

const TestUtils = {
  renderWithWrapper,
  renderWithReduxAndRouter
};

export default TestUtils;
