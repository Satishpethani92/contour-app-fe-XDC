import { Values } from 'src/types';
import { States, states } from './helpers';

export const ActiveStatesValue = {
  active: 'active',
  pending: 'pending',
  inactive: 'inactive',
  suspended: 'suspended',
  none: 'none'
} as const;

export type ActiveStatesType = Values<typeof ActiveStatesValue>;

export type ActiveStates = States<typeof ActiveStatesValue>;

export default states(ActiveStatesValue);
