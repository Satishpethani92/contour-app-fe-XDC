import { Values } from 'src/types';
import { States, states } from './helpers';

export const UserAccess = {
  approver: 'approver',
  requestor: 'requestor',
  benefactor: 'benefactor',
  none: 'none'
} as const;

export type UserAccessType = Values<typeof UserAccess>;

export type UserAccesses = States<typeof UserAccess>;

export default states(UserAccess);
