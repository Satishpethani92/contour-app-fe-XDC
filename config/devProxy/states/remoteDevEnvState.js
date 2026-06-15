const chalk = require('react-dev-utils/chalk');
const config = require('../configs/remote.config');
const devEnvUtils = require('../utils/dev-env-string');

module.exports = remoteDevEnvModule();

function remoteDevEnvModule() {
  const FALLBACK_ENTITY = 'corp-a';
  const defaultEnv = getDefaultEnv();
  let devEnv = defaultEnv;
  print(`Initialising to ${chalk.bold(devEnv)}`);

  return {
    current() {
      return devEnv;
    },
    /** @type {() => string} */
    reset() {
      devEnv = getDefaultEnv();
    },
    /** @type {(value: string) => string} */
    update(value) {
      if (!devEnvUtils.env.valid(value)) {
        print(`Unsupported ${chalk.bold(value)}`);
        return;
      }
      devEnv = value;
      print(`Switched to ${chalk.bold(devEnv)}`);
    },
    /** @type {(entity: string) => string} */
    getProxyTarget(entity) {
      // Check if we're in staging mode
      if (devEnv === 'staging') {
        return `https://${config.STAGING_HOST}`;
      }
      
      const unexpectedEntityFormat = !devEnvUtils.entity.valid(entity);
      if (unexpectedEntityFormat) {
        print(`Unexpected ${entity}. Default to ${FALLBACK_ENTITY}`);
      }
      const host = replace(config.HOST, {
        entity: devEnvUtils.entity.parse(
          unexpectedEntityFormat ? FALLBACK_ENTITY : entity
        ),
        env: devEnvUtils.env.parse(devEnv)
      });
      return `https://${host}`;
    }
  };
}

/** @type {() => string} */
function getDefaultEnv() {
  const DEFAULT_ENV = 'dev3';
  const cliOption = process.env.CONTOUR_PROXY_SERVER;
  return devEnvUtils.env.valid(cliOption) ? cliOption : DEFAULT_ENV;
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
  console.log([`[${chalk.green.bold('DEVENV(REMOTE)')}]`, ...text].join(' '));
}
