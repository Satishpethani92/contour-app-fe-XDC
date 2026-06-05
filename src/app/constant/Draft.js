import { DraftStatus } from '../../types/enum';

export const DRAFT_STATUS = DraftStatus;

export const DRAFT_STATUS_LIST = Object.values(DRAFT_STATUS);

export const DRAFT_ACTION = {
  VERIFY: 'DRAFT/VERIFY',
  APPROVE: 'DRAFT/APPROVE',
  REJECT: 'DRAFT/REJECT',
  UPDATE: 'DRAFT/UPDATE',
  DELETE: 'DRAFT/DELETE'
};

export const DRAFT_CONSUME_TYPE = {
  REPLACE: 'REPLACE',
  REJECT: 'REJECT',
  EXECUTE: 'EXECUTE',
  DELETE: 'DELETE'
};
