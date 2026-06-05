module.exports = customConfigModule();

function customConfigModule() {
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
    [ENTITY.Bank.B]: 20007,
    [ENTITY.Bank.C]: 20009,
    [ENTITY.Bank.D]: 20010
  };
  return {
    HOST: '52.163.94.58:{{port}}',
    ENTITY,
    PORTS
  };
}
