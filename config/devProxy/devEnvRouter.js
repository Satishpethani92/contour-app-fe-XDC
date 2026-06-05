const devEnvSource = require('./states/devEnvSourceState');
const customDevEnvState = require('./states/customDevEnvState');
const localDevEnvState = require('./states/localDevEnvState');
const remoteDevEnvState = require('./states/remoteDevEnvState');

module.exports = devEnvRouterModule();

function devEnvRouterModule() {
  /** @type {{[key: string]: import('http-proxy-middleware').Options['router']}} */
  const routers = {
    [devEnvSource.SOURCES.Remote]: req => {
      const { hostname } = req;
      const [entity = ''] = hostname.split('.');
      return remoteDevEnvState.getProxyTarget(entity);
    },
    [devEnvSource.SOURCES.Local]: req => {
      const { hostname } = req;
      const [entity = ''] = hostname.split('.');
      return localDevEnvState.getProxyTarget(entity);
    },
    [devEnvSource.SOURCES.Custom]: req => {
      const { hostname } = req;
      const [entity = ''] = hostname.split('.');
      return customDevEnvState.getProxyUrl(entity);
    }
  };
  return {
    /** @type {(app: import('express').Application) => void} */
    configure(app) {
      app.get('/__devenv__', (req, res) => {
        switch (devEnvSource.current()) {
          case devEnvSource.SOURCES.Remote:
            res.send(
              `${devEnvSource.current()}\n${remoteDevEnvState.current()}`
            );
            break;
          default:
            res.send(devEnvSource.current());
            break;
        }
      });
      app.get('/__devenv__/:devenv', (req, res) => {
        switch (devEnvSource.current()) {
          case devEnvSource.SOURCES.Remote:
            remoteDevEnvState.update(req.params.devenv);
            break;
          default:
            break;
        }
        res.redirect('/ui/login');
      });
      app.get('/__devsrc__/:devsrc', (req, res) => {
        devEnvSource.update(req.params.devsrc);
        res.redirect('/ui/login');
      });
    },
    // Async is allowed if required
    /* async */ router(req) {
      return routers[devEnvSource.current()](req);
    }
  };
}
