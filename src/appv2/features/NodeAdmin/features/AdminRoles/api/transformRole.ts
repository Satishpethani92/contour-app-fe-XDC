import {
  AdminRequestEvent,
  AdminRoleRequest,
  UserInfo,
  UserRoleInfo,
  UserRoleInfoDraft
} from 'src/types';
import {
  userRoleOriginalId,
  userRolePrivilege
} from 'src/appv2/utils/api/userRole';
import { userAccess } from 'src/appv2/features/NodeAdmin/utils/access';
import requestEvents from 'src/appv2/utils/status/requestEvents';
import {
  AdminRoleDraftUI,
  AdminRoleInfoUI,
  AdminRoleRequestUI
} from '../redux/common';

export const roleToRoleUIState = (role: UserRoleInfo): AdminRoleInfoUI => ({
  id: role.id,
  name: role.name,
  builtin: role.builtin,
  userCount: role.userCount,
  description: role.description,
  ldapGroup: role.ldapGroup,
  type: userRolePrivilege(role),
  users: []
});

export const requestToRequestUIState = (
  request: AdminRoleRequest
): AdminRoleRequestUI => ({
  id: request.requestId,
  originalId: request.originalId,
  created: request.requestedDate,
  event: request.event,
  name: request.draft.name,
  builtin: request.draft.builtin,
  description: request.draft.description
});

export const roleUsers = (id: string, users: UserInfo[]) => ({
  users: users.filter(({ roles }) => roles.includes(id))
});

export const userRoledraftToDraftUIState = (
  draft: UserRoleInfo,
  role: UserRoleInfo
): AdminRoleDraftUI => ({
  id: draft.id,
  originalId: userRoleOriginalId(draft) ?? draft.id,
  created: draft.status.creationTime,
  event: requestEvents(AdminRequestEvent.EDIT_LDAP_GROUP),
  access: userAccess(role.id, draft.status.createdBy),
  /** @todo function to compare changes on UserRoleInfo */
  current: role.ldapGroup,
  next: draft.ldapGroup,
  changes: null
});

export const draftToDraftUIState = (
  draft: UserRoleInfoDraft,
  role: UserRoleInfo
): AdminRoleDraftUI => {
  return userRoledraftToDraftUIState(draft.draft, role);
};
