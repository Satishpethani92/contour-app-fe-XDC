import { SessionExpire } from 'src/appv2/components/SessionExpire/SessionExpire';
import React from 'react';
import {
  renderIntoContainer,
  unmountRoot
} from 'src/app/utils/react18RootManager';
import { httpService } from 'src/app/services/http';
import { Logger } from 'src/app/services/log.service';
import http from 'src/appv2/services/http';
import { resetApplication } from 'src/appv2/modules/app/utils';
import { $expose } from 'src/app/tools';
import { getLoginPath } from 'src/appv2/routes/utils';
import { history } from 'src/router';

class SessionService {
  constructor() {
    this.warningTimer = 0;

    http.callbacks = {
      response: response => {
        /** @description do not set timer on below uris. */
        const skipUris = ['public', 'logout'];
        const uri = response.config.url;

        if (
          !skipUris.some(skip => uri.indexOf(`/${skip}`) !== -1) &&
          response.status === 200
        ) {
          this.setTimer();
        }

        return response;
      }
    };
  }

  setTimer = () => {
    this.clearTimer();
    this.warningTimer = setTimeout(this.showAlert, 1000 * 60 * 24);
  };

  clearTimer = () => {
    clearTimeout(this.warningTimer);
  };

  showAlert = () => {
    renderIntoContainer(
      React.createElement(
        SessionExpire,
        {
          onExtend: this.extendSession,
          onLogout: this.logout
        },
        null
      ),
      document.getElementById('overlap')
    );
  };

  extendSession = async () => {
    try {
      await httpService.extendSession();
      this.setTimer();
      unmountRoot(document.getElementById('overlap'));
    } catch (e) {
      Logger.error(e);
      this.logout();
    }
  };

  /**
   * Actively end the session server-side and update the client-side app
   */
  logout = () => {
    const logoutCallback = () => {
      resetApplication();
      unmountRoot(document.getElementById('overlap'));
      history.push({
        pathname: getLoginPath(history.location.pathname),
        search: '?msgId=session.expired'
      });
    };

    /** @description logout maybe failed due to session timing not in sync between FE and BE. */
    httpService.logout().finally(logoutCallback);
  };
}

/** @todo refactor session mechanism and migrate to ts. */
const sessionService = new SessionService();
$expose('sessionService', sessionService);
export { sessionService };
