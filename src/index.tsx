/**
 * @todo
 * Initial investigation suggests, during Webpack build production mode,
 * babel-loader not includes modules without exports in the output.
 * Requires further research on the reason.
 *
 * @summary suggests to not import js or ts files without exports.
 */
import 'react-app-polyfill/stable';
import React from 'react';
import ReactDOM from 'react-dom';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { Provider as ReduxProvider } from 'react-redux';
import store from 'src/store';
import App from 'src/App';
import BrowserRouter, { history } from 'src/router';
import appModule from 'src/appv2/modules/app';
import userModule from 'src/appv2/modules/user';
import identityModule from 'src/appv2/modules/identity';
import { menuModule } from 'src/appv2/modules/menus';
import notificationModule from 'src/appv2/modules/notifications';
import http from 'src/appv2/services/http';
import {
  getLoginPath,
  isLoginPath,
  isPublicPath
} from 'src/appv2/routes/utils';
import { resetApplication } from 'src/appv2/modules/app/utils';

const Provider = ReduxProvider as unknown as React.ComponentType<{
  store: typeof store;
  children: React.ReactNode;
}>;

http.callbacks = {
  error: (_, exception) => {
    if (exception.error === 401 && !isPublicPath(history.location.pathname)) {
      const search = new URLSearchParams();
      if (!isLoginPath(history.location.pathname)) {
        search.append(
          'href',
          btoa(
            `${history.location.pathname}${history.location.search}${history.location.hash}`
          )
        );
      }

      resetApplication();

      history.push({
        pathname: getLoginPath(history.location.pathname),
        search: `?${search.toString()}`
      });
    }
  }
};

ReactDOM.render(
  <Provider store={store}>
    <DynamicModuleLoader
      modules={[
        appModule,
        userModule,
        notificationModule,
        identityModule,
        menuModule
      ]}
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </DynamicModuleLoader>
  </Provider>,
  document.getElementById('root')
);
