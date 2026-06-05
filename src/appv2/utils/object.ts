// TODO: redeclare the Object functions definitions.

// Provides reference to Object.keys to return key type.
export const objectKeys = Object.keys as <T extends object>(
  obj: T
) => [keyof T];

// Provides reference to Object.values to return value type.
export const objectValues = Object.values as <T extends object>(
  obj: T
) => T[keyof T][];

// Provides reference to Object.entries to return [key, value] type.
export const objectEntries = Object.entries as <T extends object>(
  obj: T
) => [keyof T, T[keyof T]][];
