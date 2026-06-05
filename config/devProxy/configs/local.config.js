module.exports = localConfigModule();

function localConfigModule() {
  const hostName = process.env.LOCAL_PROXY_HOST || 'localhost';

  const ENTITY = {
    Corp: {
      A: 'corp-a',
      B: 'corp-b'
    },
    Bank: {
      A: 'bank-a',
      B: 'bank-b',
      C: 'bank-c',
      D: 'bank-d'
    }
  };
  const PORTS = {
    [ENTITY.Corp.A]: 20004,
    [ENTITY.Corp.B]: 20005,
    [ENTITY.Bank.A]: 20006,
    [ENTITY.Bank.B]: 20005,
    [ENTITY.Bank.C]: 20005,
    [ENTITY.Bank.D]: 20005
  };
  return {
    HOST: `${hostName}:{{port}}`,
    ENTITY,
    PORTS
  };
}
