import { objectKeys, objectValues } from './object';
import { stringHashCode } from './string';

/**
 * @description
 * De-duplicate and return unique entries.
 */
export const arrayUniqueBy = <T>(
  array: T[],
  ...properties: (keyof T)[]
): T[] => {
  const hash = {} as { [key: string]: T };

  for (let x = 0; x < array.length; x++) {
    let key = '';
    for (let p = 0; p < properties.length; p++) {
      key += array[x][properties[p]];
    }
    const hashedKey = stringHashCode(key);

    hash[hashedKey] = array[x];
  }

  return objectValues(hash);
};

/**
 * @description
 * Merge two arrays of string or number,
 * de-duplicate, and overwrite 1st array value.
 */
export const arrayMergeAndUnique = <T extends string | number>(
  arrayA: T[],
  arrayB: T[]
): T[] => {
  const hash = {} as { [key in T]: boolean };
  let x;

  for (x = 0; x < arrayA.length; x++) {
    hash[arrayA[x]] = true;
  }

  for (x = 0; x < arrayB.length; x++) {
    hash[arrayB[x]] = true;
  }

  return objectKeys(hash);
};

/**
 * @description
 * Merge two arrays of object, de-duplicate, and overwrite 1st array value.
 */
export const arrayMergeAndUniqueBy = <T>(
  arrayA: T[],
  arrayB: T[],
  property: keyof T
): T[] => {
  const hash = {} as { [key: string]: T };
  let x;

  for (x = 0; x < arrayA.length; x++) {
    hash[arrayA[x][property] as any] = arrayA[x];
  }

  for (x = 0; x < arrayB.length; x++) {
    hash[arrayB[x][property] as any] = arrayB[x];
  }

  return objectValues(hash);
};

/**
 * @description
 * Return differences of elements between two arrays.
 */
export const arrayDifferences = <T extends string | number>(
  arrayA: T[],
  arrayB: T[]
) => {
  const hash = [[], []] as T[][];

  arrayA.forEach(i => {
    !arrayB.includes(i) && hash[0].push(i);
  });

  arrayB.forEach(i => {
    !arrayA.includes(i) && hash[1].push(i);
  });

  return hash;
};
