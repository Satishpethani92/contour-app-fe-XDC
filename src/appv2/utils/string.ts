/**
 * Returns a hash code from a string
 */
export const stringHashCode = (value: string | number | boolean): number => {
  let hash = 0;
  const valueString = value.toString();
  for (let i = 0, len = valueString.length; i < len; i++) {
    const chr = valueString.charCodeAt(i);
    hash = (hash << 5) - hash + chr;
    hash |= 0; // Convert to 32bit integer
  }
  return hash;
};
