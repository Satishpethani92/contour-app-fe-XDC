import { UserSource } from 'src/types';
import { States, states } from './helpers';

export type UserSources = States<typeof UserSource>;

export default states(UserSource);
