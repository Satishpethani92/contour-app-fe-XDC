const chalk = require('react-dev-utils/chalk');
const config = require('../configs/custom.config');

module.exports = customDevEnvModule();

function customDevEnvModule() {
  return {
    /** @type {(entity: string) => string} */
    getProxyUrl(entity) {
      let port = config.PORTS[entity];
      if (!port) {
        print(
          `Unable to determine the port for ${entity}. Defaulting to ${config.ENTITY.Corp.A}`
        );
        port = config.PORTS[config.ENTITY.Corp.A];
      }
      const host = replace(config.HOST, {
        port
      });
      return `http://${host}`;
    }
  };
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
