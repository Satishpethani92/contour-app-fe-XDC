import {
  AdminRequestEvent,
  AdminUserRequest,
  MFAInfo,
  UserInfo,
  UserInfoDraft,
  UserRoleInfo
} from 'src/types';
import {
  userStatus,
  userDisplayName,
  userSources,
  userPrivileges,
  userLastActivityTimestamp,
  userOriginalId,
  userIsCreateDraft
} from 'src/appv2/utils/api/user';
import { userAccess } from 'src/appv2/features/NodeAdmin/utils/access';
import { arrayDifferences } from 'src/appv2/utils/array';
import requestEvents from 'src/appv2/utils/status/requestEvents';
import {
  AdminUserDraftUI,
  AdminUserInfoChanges,
  AdminUserInfoChangesAction,
  AdminUserInfoUI,
  AdminUserRequestUI
} from '../redux/common';

export const userToUserUIState = (user: UserInfo): AdminUserInfoUI => ({
  id: user.id,
  name: userDisplayName(user),
  email: user.email,
  lastActivityTimestamp: userLastActivityTimestamp(user),
  status: userStatus(user),
  type: userPrivileges(user),
  source: userSources(user),
  roleIds: user.roles,
  roles: []
});

export const userRoles = (roleIds: string[], roles: UserRoleInfo[]) => ({
  roleIds,
  roles: roles.filter(({ id }) => roleIds.includes(id))
});

export const requestToRequestUIState = (
  request: AdminUserRequest
): AdminUserRequestUI => ({
  id: request.requestId,
  originalId: request.originalId ?? request.requestId,
  created: request.requestedDate,
  email: request.draft.email,
  event: requestEvents(request.event),
  name: userDisplayName(request.draft),
  source: userSources(request.draft)
});

export const userDraftChanges = (
  current: string[],
  next: string[],
  roles: UserRoleInfo[]
) => ({
  current,
  next,
  changes: arrayDifferences(current, next).reduce(
    (changes, values, index) => [
      ...changes,
      ...values
        .map(value => ({
          action: index
            ? AdminUserInfoChangesAction.add
            : AdminUserInfoChangesAction.remove,
          value: roles?.find(({ id }) => id === value)
        }))
        .filter(change => !!change.value)
    ],
    [] as AdminUserInfoChanges[]
  )
});

export const userInfoDraftUIState = (
  draft: UserInfo,
  user: UserInfo,
  roles: UserRoleInfo[]
) => ({
  id: draft.id,
  originalId: userOriginalId(user),
  created: draft.status.creationTime,
  event: requestEvents(
    userIsCreateDraft(draft)
      ? AdminRequestEvent.INVITE_USER
      : AdminRequestEvent.EDIT_USER
  ),
  access: userAccess(user.id, draft.status.createdBy, user.scopedId),
  ...userDraftChanges(user.roles, draft.roles, roles)
});

export const mfaDraftUIState = (draft: MFAInfo, user: UserInfo) => ({
  id: draft.id,
  originalId: userOriginalId(user),
  created: draft.createdAt,
  event: requestEvents(AdminRequestEvent.MFA_RESET),
  access: userAccess(user.id, draft.createdBy, user.scopedId),
  current: null,
  next: null,
  changes: null
});

export const draftToDraftUIState = (
  draft: UserInfoDraft,
  user: UserInfo,
  roles: UserRoleInfo[]
): AdminUserDraftUI => {
  if (draft.draftEvent === AdminRequestEvent.MFA_RESET) {
    return mfaDraftUIState(draft.draft, user);
  }

  return userInfoDraftUIState(draft.draft, user, roles);
};
