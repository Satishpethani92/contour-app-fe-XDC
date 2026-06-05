import { Values } from 'src/types';
import { States, states } from './helpers';

export const EnabledStatesValue = {
  enabled: 'enabled',
  disabled: 'disabled'
} as const;

export type EnabledStatesType = Values<typeof EnabledStatesValue>;

export type EnabledStates = States<typeof EnabledStatesValue>;

export default states(EnabledStatesValue);
