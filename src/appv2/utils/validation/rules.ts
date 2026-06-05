export const isNotEmpty = <T>(value?: T) => {
  if (!value) {
    return false;
  }
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  switch (typeof value) {
    case 'string':
      return (value?.trim?.()?.length ?? 0) > 0;
    case 'object':
      return Object.keys(value).length > 0;
    default:
      return true;
  }
};

export const isEmpty = <T>(value?: T) => !isNotEmpty(value);

export const isMatch = <T extends string = any>(a?: T, b?: T) => {
  if (typeof a === 'string' && typeof a !== typeof b) {
    return false;
  }
  return a === b;
};

export const isNotMatch = <T extends string = any>(a?: T, b?: T) =>
  !isMatch(a, b);
