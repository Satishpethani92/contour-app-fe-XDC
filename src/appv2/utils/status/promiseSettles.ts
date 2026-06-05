import { Values } from 'src/types';
import { States, states } from './helpers';

export const PromiseSettlesValue = {
  fulfilled: 'fulfilled',
  rejected: 'rejected'
} as const;

export type PromiseSettlesType = Values<typeof PromiseSettlesValue>;

export type PromiseSettles = States<typeof PromiseSettlesValue>;

export default states(PromiseSettlesValue);
