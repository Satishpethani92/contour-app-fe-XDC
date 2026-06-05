const chalk = require('react-dev-utils/chalk');

module.exports = devEnvSourceStateModule();

function devEnvSourceStateModule() {
  const SOURCES = {
    Remote: 'remote',
    Local: 'local',
    Custom: 'custom'
  };
  let envSource = SOURCES.Remote;
  switch (process.env.CONTOUR_PROXY_SERVER?.toLowerCase()) {
    case 'local':
      envSource = SOURCES.Local;
      break;
    case 'custom':
      envSource = SOURCES.Custom;
      break;
    default:
      break;
  }
  print(`Forwarding to ${envSource}`);
  return {
    SOURCES,
    /**@type {(source: string) => void} */
    update(source) {
      if (!Object.values(SOURCES).some(src => src === source)) {
        print(`Unsupported ${chalk.bold(String(source))}`);
      }
      envSource = source;
      print(`Switched to ${chalk.bold(source)}`);
    },
    /**@type {() => string} */
    current() {
      return envSource;
    }
  };
}

/** @type {(text: string | string[]) => void} */
function print(...text) {
  console.log([`[${chalk.green.bold('DEVSRC')}]`, ...text].join(' '));
}
