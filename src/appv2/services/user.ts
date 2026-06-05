import {
  UserInfo,
  PaginationResponse,
  PaginationRequest,
  GetUsersApiParams,
  ExceptionMessage,
  PatchUserRolesApiParams,
  AdminUserRequest,
  AddAdminUserResponse,
  AddAdminUserPayload,
  BackendApiException
} from 'src/types';
import { history } from 'src/router';
import { userService } from 'src/app/services/user.service';
import { makeUrlBuilder } from 'src/appv2/utils/url';
import { userPrivileges } from 'src/appv2/utils/api/user';
import { isNodeAdminPath } from 'src/appv2/routes';
import http from './http';

export const getIsMaker = userService.isMaker as () => boolean;

export const getIdentity = userService.getIdentity as () => string;

const userURL = makeUrlBuilder`/user/${'type'}`;
const userNodeAdminURL = makeUrlBuilder`/nodeadmin/user/${'type'}`;

export const getCurrentUserInfo = () =>
  http.get<UserInfo>(userURL({ type: 'current' })).then(response => {
    const privileges = userPrivileges(response);

    if (isNodeAdminPath(history.location.pathname) && !privileges.NODEADMIN) {
      throw new Error(ExceptionMessage.nodeAdminMissingPermission);
    }

    return response;
  });

export const getCurrentNodeAdminInfo = () =>
  http.get<UserInfo>(userNodeAdminURL({ type: 'current' }));

export const getAllCurrentIdentityUsers = (draft = true) =>
  http.get<UserInfo[]>(userURL({ type: `currentidentity/all?draft=${draft}` }));

export const getUser = (id: string) =>
  http.get<UserInfo>(userURL({ type: id }));

export const approveUserRequest = (id: string) =>
  http.put<void>(userURL({ type: `${id}/approve` }));

export const rejectUserRequest = (id: string) =>
  http.put<void>(userURL({ type: `${id}/reject` }));

export const editUserRoles = (id: string, data: PatchUserRolesApiParams) =>
  http.patch<UserInfo>(userURL({ type: `${id}/role` }), {
    data
  });

export const getAdminUsers = (params?: PaginationRequest<GetUsersApiParams>) =>
  http.get<PaginationResponse<UserInfo>>(userNodeAdminURL(), {
    params
  });

export const getAdminUser = (id: string) =>
  http.get<UserInfo>(userNodeAdminURL({ type: id }));

export const getAdminUsersByRole = (id: string) =>
  http.listAll<UserInfo>(userNodeAdminURL(), { roleid: id });

export const getAllAdminUsers = () =>
  http.get<UserInfo[]>(userNodeAdminURL({ type: 'all' }));

export const getAdminUserRequestsReceived = () =>
  http.get<AdminUserRequest[]>(userNodeAdminURL({ type: `request/received` }));

export const getAdminUserRequestsSent = () =>
  http.get<AdminUserRequest[]>(userNodeAdminURL({ type: `request/sent` }));

export const createAdminUsers = (data: AddAdminUserPayload) =>
  http.post<AddAdminUserResponse>(userNodeAdminURL(), { data });

export const editAdminUserRoles = (id: string, data: PatchUserRolesApiParams) =>
  http.patch<UserInfo>(userNodeAdminURL({ type: `${id}/role` }), {
    data
  });

export const approveAdminUser = (id: string) =>
  http.put<BackendApiException>(userNodeAdminURL({ type: `${id}/approve` }));

export const rejectAdminUser = (id: string) =>
  http.put<BackendApiException>(userNodeAdminURL({ type: `${id}/reject` }));

export const resetNodeAdminOnboardingToken = (id: string) =>
  http.put<BackendApiException>(userNodeAdminURL({ type: `${id}/resetToken` }));

export const getCurrentUserIdentities = () =>
  http.get<string[]>(userURL({ type: 'current/identity/all' }));

export const switchUserIdentity = (identity: string) => {
  return http.put<string[]>(userURL({ type: 'current/identity' }), {
    data: identity,
    headers: { 'Content-Type': 'text/plain' }
  });
};
