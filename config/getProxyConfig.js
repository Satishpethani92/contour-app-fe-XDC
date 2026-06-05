const { createProxyMiddleware } = require('http-proxy-middleware');
const chalk = require('react-dev-utils/chalk');
const { configure, router } = require('./devProxy');

/* [LEGACY] */
const port = process.env.PORT || 8081;
const proxyServer = process.env.CONTOUR_PROXY_SERVER || 'dev3';
const isLocal = proxyServer === 'local';
const isCustom = proxyServer === 'custom';
const ENTITY_ROUTE = 'contour.local';
const ENTITIES = ['corp-a', 'corp-b', 'bank-a', 'bank-b', 'bank-c', 'bank-d'];
const entities = process.env.CONTOUR_NODE
  ? process.env.CONTOUR_NODE.split(',')
  : ENTITIES;

// Dev environment proxy CONTOUR_PROXY_SERVER['dev1', 'dev2', 'dev3']
function getDevServer() {
  const SERVER_MAP = {
    dev1: '1.dev.contournetwork.io',
    dev2: '2.dev.contournetwork.io',
    dev3: '3.dev.contournetwork.io',
    dev4: '4.dev.contournetwork.io',
    dev5: '5.dev.contournetwork.io',
    dev6: '6.dev.contournetwork.io',
    dev7: '7.dev.contournetwork.io',
    dev8: '8.dev.contournetwork.io',
    dev9: '9.dev.contournetwork.io',
    dev10: '10.dev.contournetwork.io',
    dev11: '11.dev.contournetwork.io',
    dev12: '12.dev.contournetwork.io'
  };
  const server = SERVER_MAP[proxyServer];

  return entities.reduce((routes, entity) => {
    const routeEntity = entity.replace('-', '');
    routes[
      `${entity}.${ENTITY_ROUTE}:${port}`
    ] = `https://${routeEntity}.${server}`;
    return routes;
  }, {});
}

// Local environment proxy CONTOUR_PROXY_SERVER['local']
function getLocalServer() {
  const ENTITY_PORT_MAP = {
    'corp-a': 20004,
    'corp-b': 20005,
    'bank-a': 20006,
    'bank-b': 20007,
    'bank-c': 20009,
    'bank-d': 20010
  };
  return entities.reduce((routes, entity) => {
    const entityPort = ENTITY_PORT_MAP[entity];
    routes[
      `${entity}.${ENTITY_ROUTE}:${port}`
    ] = `http://localhost:${entityPort}`;
    return routes;
  }, {});
}

// Custom environment proxy CONTOUR_PROXY_SERVER['custom']
function getCustomServer() {
  const ENTITY_PORT_MAP = {
    'corp-a': 20004,
    'corp-b': 20005,
    'bank-a': 20007,
    'bank-b': 20006,
    'bank-c': 20009,
    'bank-d': 20009
  };
  return entities.reduce((routes, entity) => {
    const entityPort = ENTITY_PORT_MAP[entity];
    routes[
      `${entity}.${ENTITY_ROUTE}:${port}`
    ] = `http://52.163.94.58:${entityPort}`;
    return routes;
  }, {});
}

function getLegacyRouter() {
  const router = isCustom
    ? getCustomServer()
    : isLocal
    ? getLocalServer()
    : getDevServer();

  console.log();
  console.log(`[Nodes] ${chalk.cyan(entities.join(', '))}`);
  console.log();

  return {
    router,
    target: router[`${entities[0]}.${ENTITY_ROUTE}:${port}`]
  };
}
/* [LEGACY][END] */

// Blanket local domain
module.exports = {
  CONTOUR_LOCAL_DOMAIN: `.${ENTITY_ROUTE}`,
  getProxyConfig: function (app) {
    const useLegacyConfig = process.env.LEGACY_PROXY_CONFIG === 'true';
    if (useLegacyConfig) {
      app.use(
        createProxyMiddleware({
          pathFilter: ['/api', '/login', '/logout', '/saml2'],
          secure: true,
          changeOrigin: true,
          ws: true,
          ...getLegacyRouter()
        })
      );
      return;
    }

    configure(app);
    app.use(
      createProxyMiddleware({
        pathFilter: ['/api', '/login', '/logout', '/saml2'],
        secure: true,
        changeOrigin: true,
        ws: true,
        router
      })
    );
  }
};
