import { UserParty } from 'src/types';
import { States, states } from './helpers';

export type UserParties<U> = States<typeof UserParty, U>;

export default states(UserParty);
