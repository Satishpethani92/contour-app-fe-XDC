export * from './forms';
export * from './autobind';

export function attach(properties) {
  return function (target) {
    for (let key in properties) {
      target.prototype[key] = properties[key];
    }
    return target;
  };
}
