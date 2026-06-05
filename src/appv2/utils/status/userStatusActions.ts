import { UserCheckerStatusAction } from 'src/types';
import { States, states } from './helpers';

export type UserStatusActions = States<typeof UserCheckerStatusAction>;

export default states(UserCheckerStatusAction);
