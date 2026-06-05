import get from 'lodash/get';

import {
  isResetUserRequestPending,
  isUserPendingOnboard
} from '../features/Settings/utils';

function getUserRoleStatusCode(role, prevObject) {
  const { status, roleEnabled } = role;
  const { checkResult } = status;
  let action = '';

  if (roleEnabled) {
    if (prevObject && prevObject.roleEnabled === false) {
      action = 'REACTIVATED';
    } else {
      action = status.action;
    }
  } else {
    action = 'REMOVED';
  }

  let draftStatus = '';
  if (checkResult === true) {
    if (roleEnabled === true) {
      return 'ACTIVATED';
    } else if (roleEnabled === false) {
      return 'DEACTIVATED';
    }
  } else if (checkResult === false) {
    draftStatus = 'REJECTED';
  } else if (checkResult === null) {
    draftStatus = 'PENDING';
  }

  if (action) {
    draftStatus = action + ':' + draftStatus;
  }

  return draftStatus;
}

function getUserManagementStatusCode(userDraft) {
  const { status: statusObject, accountEnabled, properties, roles } = userDraft;
  const checkResult = get(statusObject, 'checkResult');
  const isIdentityRemovalReqForDraftUser = roles?.length === 0;
  let action = '';
  if (isResetUserRequestPending(properties)) {
    action = 'RESET';
  } else if (isUserPendingOnboard(userDraft)) {
    return 'PENDING_ONBOARD';
  } else if (!isIdentityRemovalReqForDraftUser) {
    action = get(statusObject, 'action');
  } else {
    action = 'IDENTITY_REMOVED';
  }

  const active = get(statusObject, 'active');
  let status = null;

  if (checkResult === true) {
    if (active === true) {
      if (!accountEnabled && accountEnabled !== undefined) {
        return 'DEACTIVATED';
      }
      return 'ACTIVATED';
    } else if (active === false) {
      return 'DEACTIVATED';
    }
  } else if (checkResult === false) {
    status = 'REJECTED';
  } else if (checkResult === null) {
    status = 'PENDING';
  }

  if (action) {
    status = action + ':' + status;
  }

  return status;
}

function getClientAuthStatusCode(client) {
  const { active, checkResult } = client.status;
  let status = null;

  let action = active ? client.status.action : 'REMOVED';

  if (checkResult === true) {
    if (active === true) {
      return 'ACTIVATED';
    } else if (active === false) {
      return 'DEACTIVATED';
    }
  } else if (checkResult === false) {
    status = 'REJECTED';
  } else if (checkResult === null) {
    status = 'PENDING';
  }

  if (action) {
    status = action + ':' + status;
  }

  return status;
}

function isInDraft(status) {
  return status.checkResult !== true;
}

function getUserManagementStatus(user) {
  const status = getUserManagementStatusCode(user);
  return mapStatusCodeToI18nKey(status);
}

function mapStatusCodeToI18nKey(status) {
  switch (status) {
    case 'ACTIVATED':
      return 'common.label.active';
    case 'DEACTIVATED':
      return 'common.label.deactivated';
    case 'ADDED:REJECTED':
    case 'EDITED:REJECTED':
    case 'REMOVED:REJECTED':
      return 'common.label.rejected';
    case 'ADDED:PENDING':
    case 'EDITED:PENDING':
    case 'REMOVED:PENDING':
    case 'IDENTITY_REMOVED:PENDING':
      return 'common.label.pending';
    default:
      return null;
  }
}

function getUserManagementSubStatus(statusObject) {
  // TODO: no sub status displayed until further instruction from product team
  return '';
}

function getUserManagementStatusAndDraftI18nKey(statusCode, canExecute) {
  switch (statusCode) {
    case 'EDITED:PENDING':
      return 'features.UserManagement.label.pendingEditApproval';
    case 'ADDED:PENDING':
      return 'features.UserManagement.label.pendingCreationApproval';
    case 'REMOVED:PENDING':
      return 'features.UserManagement.label.pendingDeactivationApproval';
    case 'IDENTITY_REMOVED:PENDING':
      return 'features.UserManagement.label.pendingIdentityAccessRemoval';
    case 'REACTIVATED:PENDING':
      return 'features.UserManagement.label.pendingReactivationApproval';
    case 'ACTIVATED':
      return 'common.label.active';
    case 'RESET:REJECTED':
    case 'ADDED:REJECTED':
    case 'EDITED:REJECTED':
    case 'REMOVED:REJECTED':
    case 'REACTIVATED:REJECTED':
      if (canExecute) {
        return 'common.label.rejected';
      } else {
        return 'features.UserManagement.label.pendingUpdate';
      }
    case 'DEACTIVATED':
      return 'common.label.deactivated';
    case 'RESET:PENDING':
      return 'Pending account reset';
    case 'PENDING_ONBOARD':
      return 'features.Settings.CompanySettings.User.label.pendingOnboard';
  }
}

const StatusConversion = {
  getUserManagementStatusCode,
  getUserManagementStatus,
  getUserManagementSubStatus,
  getUserManagementStatusAndDraftI18nKey,
  isInDraft,
  getUserRoleStatusCode,
  getClientAuthStatusCode,
  mapStatusCodeToI18nKey
};

export { StatusConversion };
