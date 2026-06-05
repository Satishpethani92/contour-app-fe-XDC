import {
  AUDIT_TRAIL_ACTION,
  AUDIT_TRAIL_STATUS
} from '../../../../constant/AuditTrail';

const auditTrailActionTypeToI18nKeyMap = {
  [AUDIT_TRAIL_ACTION.LOGIN]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.login',
  [AUDIT_TRAIL_ACTION.LOGOUT]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.logout',
  [AUDIT_TRAIL_ACTION.FORGOT_PASSWORD]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.forgotPassword',
  [AUDIT_TRAIL_ACTION.RESET_PASSWORD]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.resetPassword',
  [AUDIT_TRAIL_ACTION.CHANGE_PASSWORD]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.changePassword',
  [AUDIT_TRAIL_ACTION.ACCESS_IDENTITY]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.accessIdentity',
  [AUDIT_TRAIL_ACTION.ADMIN_CREATE_USER]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.inviteUser',
  [AUDIT_TRAIL_ACTION.ADMIN_EDIT_USER]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.editUser',
  [AUDIT_TRAIL_ACTION.ADMIN_DEACTIVATE_USER]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.deactivateUser',
  [AUDIT_TRAIL_ACTION.ADMIN_CREATE_ROLE]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.createRole',
  [AUDIT_TRAIL_ACTION.ADMIN_EDIT_ROLE]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.editRole',
  [AUDIT_TRAIL_ACTION.ADMIN_DEACTIVATE_ROLE]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.deactivateRole',
  [AUDIT_TRAIL_ACTION.ADMIN_ACTIVATE_ROLE]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.activateRole',
  [AUDIT_TRAIL_ACTION.REQUEST_MFA_RESET]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.requestMFAReset',
  [AUDIT_TRAIL_ACTION.ADMIN_RESET_MFA]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.adminMFAReset',
  [AUDIT_TRAIL_ACTION.ADMIN_RESET_ACCOUNT]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.resetAccount',
  [AUDIT_TRAIL_ACTION.ACTIVATE_MFA]:
    'features.UserManagement.AuditTrail.AuditTrailAction.label.activateMFA'
};

export const getI18nKeyFromAuditTrailAction = action =>
  auditTrailActionTypeToI18nKeyMap[action];

const auditTrailStatusToI18nKeyMap = {
  [AUDIT_TRAIL_STATUS.SUCCESS]:
    'features.UserManagement.AuditTrail.AuditTrailStatus.label.success',
  [AUDIT_TRAIL_STATUS.FAIL]:
    'features.UserManagement.AuditTrail.AuditTrailStatus.label.failed'
};

export const getI18nKeyFromAuditTrailStatus = status =>
  auditTrailStatusToI18nKeyMap[status];

export const initialQueryParamsForm = {
  fromDate: null,
  toDate: null,
  users: [],
  actions: [],
  success: false,
  fail: false
};

export const buildAuditTrailQueryParams = (
  queryParamsForm = initialQueryParamsForm
) => {
  let status;
  if (queryParamsForm.success) {
    status = AUDIT_TRAIL_STATUS.SUCCESS;
  } else if (queryParamsForm.fail) {
    status = AUDIT_TRAIL_STATUS.FAIL;
  }

  return {
    action:
      queryParamsForm.actions?.length > 0
        ? queryParamsForm.actions.map(it => it.value)
        : undefined,
    status,
    email:
      queryParamsForm.users?.length > 0
        ? queryParamsForm.users.map(it => it.value)
        : undefined,
    fromDate:
      queryParamsForm.toDate && queryParamsForm.fromDate
        ? queryParamsForm.fromDate.getTime()
        : undefined,
    toDate:
      queryParamsForm.toDate && queryParamsForm.fromDate
        ? queryParamsForm.toDate.getTime()
        : undefined
  };
};
