import {
  AuditLogContent,
  AuditLogEvent,
  AuditLogRequest,
  PaginationRequestWithParam,
  PaginationResponse,
  UserInfo
} from 'src/types';

export const IDENTIFIER = 'NodeAdminAudit';

export type AuditLogSliceState = {
  [IDENTIFIER]: AuditLogState;
};

export const AuditLogEventI18nMap = {
  [AuditLogEvent.EDIT_ROLES]: 'events:editRoles',
  [AuditLogEvent.LOGIN]: 'events:logIn',
  [AuditLogEvent.LOGOUT]: 'events:logOut',
  [AuditLogEvent.ADMIN_CREATE_USER]: 'events:inviteUser',
  [AuditLogEvent.ADMIN_EDIT_USER]: 'events:editUser',
  [AuditLogEvent.FORGOT_PASSWORD]: 'events:forgotPassword',
  [AuditLogEvent.RESET_PASSWORD]: 'events:resetPassword',
  [AuditLogEvent.CHANGE_PASSWORD]: 'events:changePassword',
  [AuditLogEvent.DISABLE_MFA]: 'events:disableMfa',
  [AuditLogEvent.ENABLE_MFA]: 'events:enableMfa',
  [AuditLogEvent.ACTIVATE_MFA]: 'events:activateMfa',
  [AuditLogEvent.ADMIN_RESET_MFA]: 'events:resetMfa',
  [AuditLogEvent.DISABLE_SAML]: 'events:disableSaml',
  [AuditLogEvent.ENABLE_SAML]: 'events:enableSaml',
  [AuditLogEvent.UPDATE_SAML]: 'events:updateSaml'
};

export type AuditLogState = {
  response?: PaginationResponse<AuditLogContent>;
  request: PaginationRequestWithParam<AuditLogRequest>;
  admins: UserInfo[];
};
