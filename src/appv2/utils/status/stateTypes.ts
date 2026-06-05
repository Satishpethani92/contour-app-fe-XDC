import { StateType } from 'src/types';
import { States, states } from './helpers';

export type StateTypes = States<typeof StateType>;

export default states(StateType);
