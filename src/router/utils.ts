export const pathParamUUID = (
  key: string,
  optional = false
): /** @description for type compatibility with react-router-dom's generatePath  */
`:${typeof key}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})${
  | '?'
  | ''}` => {
  return `:${key}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})${
    optional ? '?' : ''
  }`;
};
