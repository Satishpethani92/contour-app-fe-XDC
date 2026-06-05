import { ScopeId } from './applicationHelper';
import { Nullable, Values } from './helpers';

export const MfaAction = {
  ENABLE: 'ENABLE',
  DISABLE: 'DISABLE',
  APPROVE: 'APPROVE',
  REJECT: 'REJECT',
  PENDING_ENABLE: 'PENDING_ENABLE',
  PENDING_DISABLE: 'PENDING_DISABLE'
} as const;

export type MfaActionType = Values<typeof MfaAction>;

export type MFASettingsStatus = {
  checkResult: boolean | null;
  checkedAt: number | null;
  checkedBy: ScopeId | null;
  createdBy: ScopeId | null;
  creationTime: number | null;
  existing: MfaActionType | null;
  proposed: MfaActionType | null;
};

export type MFAInfo = {
  id: string;
  type: 'MFA';
  status: Nullable<'PENDING'>;
  createdBy: Nullable<ScopeId>;
  updatedBy: Nullable<ScopeId>;
  createdAt: number;
  updatedAt: Nullable<number>;
};
