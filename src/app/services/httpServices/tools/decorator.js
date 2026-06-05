export function attach(prototype) {
  return target => {
    for (let fn in prototype) {
      target.prototype[fn] = prototype[fn];
    }
    return target;
  };
}
