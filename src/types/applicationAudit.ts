import { FormFlowType } from 'src/appv2/features/LetterOfCredit/features/DocumentCredit/form';
import { DraftComment } from './applicationDraft';
import { IPAddress } from './applicationHelper';
import { DraftActionStatusType, FlowPresentationType } from './enum';
import { Nullable, Values } from './helpers';

export interface AuditLogContent {
  id: string;
  ipAddress: IPAddress;
  email: string;
  action: AuditLogEventType;
  status: AuditLogStatusType;
  description: string;
  recordedAt: number | string;
}

export type AuditLogRequest = {
  action?: AuditLogEventType[];
  fromDate?: number;
  toDate?: number;
  status?: AuditLogStatusType;
  email?: string[];
};

export const AuditLogStatus = {
  SUCCESS: 'SUCCESS',
  FAIL: 'FAIL'
} as const;

export type AuditLogStatusType = Values<typeof AuditLogStatus>;

export const AuditLogEvent = {
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  EDIT_ROLES: 'ADMIN_EDIT_ROLE',
  ADMIN_CREATE_USER: 'ADMIN_CREATE_USER',
  ADMIN_EDIT_USER: 'ADMIN_EDIT_USER',
  FORGOT_PASSWORD: 'FORGOT_PASSWORD',
  RESET_PASSWORD: 'RESET_PASSWORD',
  CHANGE_PASSWORD: 'CHANGE_PASSWORD',
  ENABLE_MFA: 'ENABLE_MFA',
  DISABLE_MFA: 'DISABLE_MFA',
  ACTIVATE_MFA: 'ACTIVATE_MFA',
  ADMIN_RESET_MFA: 'ADMIN_RESET_MFA',
  ENABLE_SAML: 'ENABLE_SAML',
  DISABLE_SAML: 'DISABLE_SAML',
  UPDATE_SAML: 'UPDATE_SAML'
} as const;

export type AuditLogEventType = Values<typeof AuditLogEvent>;

export type ActivityLogDraftHistory<T = object> = {
  scopedId: string;
  dateTime: number;
  comments: DraftComment[];
  actionLog?: {
    flowName?: FlowPresentationType | FormFlowType;
    key?: DraftActionStatusType;
    to?: string;
    through?: string;
    party?: string;
    i18nKey: string;
  } & T;
};

type ActivityActionLog = {
  i18nKey: string;
  i18nParams: string[];
  key: string;
  to?: string;
  through?: string;
  party?: string;
  type: string;
};

export type ActivityLogDraftHistoryActionLogUI = {
  draftUserDisplayName?: string;
};

export type ActivityLogResponse<T = object> = {
  dateTime: number;
  draftHistory: ActivityLogDraftHistory<T>[];
  actionLog: Nullable<ActivityActionLog>;
  comment?: string;
  identity: string;
  status: {
    i18nKey: string;
    key: string;
  };
  statusWithDraft: {
    i18nKey: string;
    key: string;
  };
  transactionId: number;
};
