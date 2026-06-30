const chalk = require('react-dev-utils/chalk');
const config = require('../configs/local.config');

module.exports = localDevEnvModule();

function localDevEnvModule() {
  return {
    /** @type {(entity: string) => string} */
    getProxyTarget(entity) {
      if (entity === 'localhost' || entity === '127' || entity === '') {
        entity = getFallbackEntity();
      }
      let port = config.PORTS[entity];
      if (!port) {
        const fallbackEntity = getFallbackEntity();
        print(
          `Unable to determine the port for ${entity}. Defaulting to ${fallbackEntity}`
        );
        port = config.PORTS[fallbackEntity];
      }
      const host = replace(config.HOST, {
        port
      });
      return `http://${host}`;
    }
  };
}

function getFallbackEntity() {
  const configuredEntity = process.env.CONTOUR_NODE;
  if (configuredEntity && config.PORTS[configuredEntity]) {
    return configuredEntity;
  }
  return config.ENTITY.Corp.A;
}

/** @type {(text: string, params?: { [key: string]: any }) => string} */
function replace(text, params) {
  return Object.entries(params || {}).reduce((current, [key, value]) => {
    if (!key) return current;
    return current.replace(`{{${key}}}`, String(value ?? ''));
  }, text);
}

/** @type {(text: string | string[]) => void} */
function print(...text) {
  console.log([`[${chalk.green.bold('DEVENV(LOCAL)')}]`, ...text].join(' '));
}
