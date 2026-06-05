import { UserPrivilege } from 'src/types';
import { States, states } from './helpers';

export type UserPrivileges<U> = States<typeof UserPrivilege, U>;

export default states(UserPrivilege);
