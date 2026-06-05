import { AdminRequestEvent } from 'src/types';
import { States, states } from './helpers';

export type RequestEvents = States<typeof AdminRequestEvent>;

export default states(AdminRequestEvent);
