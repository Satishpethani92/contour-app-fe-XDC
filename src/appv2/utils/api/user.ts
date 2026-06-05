import {
  UserInfo,
  UserAccountStatus,
  UserProperties,
  UserCheckerStatusAction,
  UserPrivilege,
  UserScope
} from 'src/types';
import activeStates from 'src/appv2/utils/status/activeStates';
import privilegeStates from 'src/appv2/utils/status/userPrivileges';
import sourceStates from 'src/appv2/utils/status/userSources';
import statusActionStates from 'src/appv2/utils/status/userStatusActions';

export const userStatus = (user: UserInfo) => {
  return activeStates(values => {
    switch (user.userStatus) {
      case UserAccountStatus.ACTIVE:
        return values.active;
      case UserAccountStatus.PENDING_ONBOARDING:
        return values.pending;
      case UserAccountStatus.INACTIVE:
        return values.inactive;
      case UserAccountStatus.DRAFT:
      default:
        return values.none;
    }
  });
};

export const userPrivileges = (user: UserInfo) =>
  privilegeStates(user.userType);

export const userSources = (user: UserInfo) => sourceStates(user.userSource);

export const userProperties = (user: UserInfo) =>
  user.properties.reduce((map, { propertyKey, propertyValue }) => {
    map[propertyKey] = propertyValue;
    return map;
  }, {} as { [key in UserProperties['propertyKey']]: UserProperties['propertyValue'] });

export const userDisplayName = (user: UserInfo) => {
  const [shortEmail] = user.email.split('@');
  return user.pendingOnboarding ? shortEmail : user.displayName;
};

export const userIsPendingApproval = (user: UserInfo) =>
  user.userStatus === UserAccountStatus.DRAFT &&
  user.status.checkResult === null;

export const userOriginalId = (user: UserInfo) =>
  userIsPendingApproval(user) ? user.status.prevObjId : user.id;

export const userStatusActions = (user: UserInfo) =>
  userIsPendingApproval(user) ? statusActionStates(user.status.action) : null;

export const userLastActivityTimestamp = (user: UserInfo) =>
  userIsPendingApproval(user)
    ? user.status.creationTime
    : user.lastActivityTime;

export const userIsCreateDraft = (user: UserInfo) =>
  userIsPendingApproval(user) &&
  user.status.action === UserCheckerStatusAction.ADDED;

export const userIsIdentityAdmin = (user: UserInfo) =>
  user.userType?.includes(UserPrivilege.IDENTITYADMIN);

export const userScopeId = (user: UserInfo) => user?.scopedId || '';

export const userIsLDAPUser = (user: UserInfo) => {
  const [source] = userScopeId(user).split(':');
  return source.toUpperCase() === UserScope.LDAP;
};
