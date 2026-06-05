module.exports = devEnvStringUtils();

function devEnvStringUtils() {
  const envPattern = /^(dev)(?:0*)([0-9]+)$/i;
  const entityPattern = /^(corp|bank)-([a-zA-Z0-9]+)$/i;

  return {
    entity: {
      /** @type {(value?: string) => boolean} */
      valid(value) {
        return entityPattern.test(value);
      },
      /** @type {(value: string) => `${number}`} */
      parse(value) {
        const [, ent1 = '', ent2 = ''] = entityPattern.exec(value) || [];
        return [ent1, ent2].join('');
      }
    },
    env: {
      /** @type {(value?: string) => boolean} */
      valid(value) {
        return envPattern.test(value) || value === 'staging';
      },
      /** @type {(value?: `dev${number}`) => `${number}`} */
      parse(value) {
        if (value === 'staging') return 'staging';
        const [, env1, env2] = envPattern.exec(value);
        return [env2, env1].join('.');
      }
    }
  };
}
