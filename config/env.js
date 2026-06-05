const fs = require('fs');
const path = require('path');
const paths = require('./paths');

// Make sure that including paths.js after env.js will read .env variables.
delete require.cache[require.resolve('./paths')];

const NODE_ENV = process.env.NODE_ENV;
if (!NODE_ENV) {
  throw new Error(
    'The NODE_ENV environment variable is required but was not specified.'
  );
}

// We support resolving modules according to `NODE_PATH`.
// This lets you use absolute paths in imports inside large monorepos.
// It works similar to `NODE_PATH` in Node itself:
// https://nodejs.org/api/modules.html#modules_loading_from_the_global_folders
// Note that unlike in Node, only *relative* paths from `NODE_PATH` are honored.
// Otherwise, we risk importing Node.js core modules into an app instead of webpack shims.
// We also resolve them to make sure all tools using them work consistently.
const appDirectory = fs.realpathSync(process.cwd());
process.env.NODE_PATH = (process.env.NODE_PATH || '')
  .split(path.delimiter)
  .filter(folder => folder && !path.isAbsolute(folder))
  .map(folder => path.resolve(appDirectory, folder))
  .join(path.delimiter);

// Provides list of custom environment variables.
// Webpack will exposes all allowed environment variables if no key match,
// set empty value here to suppress the behaviour.

const customVariables = {
  // styled-components: variables uses.
  REACT_APP_SC_ATTR: '',
  SC_ATTR: '',
  REACT_APP_SC_DISABLE_SPEEDY: '',
  SC_DISABLE_SPEEDY: '',
  CONTOUR_DEBUG_MODE: process.env.CONTOUR_DEBUG_MODE
};

function getClientEnvironment(publicUrl) {
  const raw = {
    // Useful for determining whether we’re running in production mode.
    // Most importantly, it switches React into the correct mode.
    NODE_ENV: process.env.NODE_ENV || 'development',
    PRODUCT_NAME: process.env.PRODUCT_NAME || 'Contour',
    // Useful for resolving the correct path to static assets in `public`.
    // For example, <img src={process.env.PUBLIC_URL + '/img/logo.png'} />.
    // This should only be used as an escape hatch. Normally you would put
    // images into the `src` and `import` them in code to get their paths.
    PUBLIC_URL: publicUrl,
    // We support configuring the sockjs pathname during development.
    // These settings let a developer run multiple simultaneous projects.
    // They are used as the connection `hostname`, `pathname` and `port`
    // in webpackHotDevClient. They are used as the `sockHost`, `sockPath`
    // and `sockPort` options in webpack-dev-server.
    WDS_SOCKET_HOST: process.env.WDS_SOCKET_HOST,
    WDS_SOCKET_PATH: process.env.WDS_SOCKET_PATH,
    WDS_SOCKET_PORT: process.env.WDS_SOCKET_PORT,
    // Whether or not react-refresh is enabled.
    // react-refresh is not 100% stable at this time,
    // which is why it's disabled by default.
    // It is defined here so it is available in the webpackHotDevClient.
    FAST_REFRESH: process.env.FAST_REFRESH !== 'false',
    // TODO: remove DEBUG_MODE
    DEBUG_MODE: process.env.DEBUG_MODE || false,
    'window.DEBUG_MODE': process.env.DEBUG_MODE || false,
    "window['DEBUG_MODE']": process.env.DEBUG_MODE || false,

    ...customVariables
  };
  // Stringify all values so we can feed into webpack DefinePlugin
  const stringified = {
    'process.env': Object.keys(raw).reduce((env, key) => {
      env[key] = JSON.stringify(raw[key]);
      return env;
    }, {})
  };

  process.env.CONTOUR_NODE = process.env.CONTOUR_NODE;

  return { raw, stringified };
}

module.exports = getClientEnvironment;
