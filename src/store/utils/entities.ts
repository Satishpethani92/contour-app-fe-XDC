import { EntityId, Update } from '@reduxjs/toolkit';

export const entityUpdate = <T>(id: EntityId, updates: T): Update<T> => ({
  id,
  changes: { ...updates }
});
