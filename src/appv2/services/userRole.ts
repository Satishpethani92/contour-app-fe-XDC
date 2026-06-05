import {
  UserRoleInfo,
  BackendApiException,
  PaginationResponse,
  PaginationRequest,
  AdminRoleRequest,
  CurrentIdentityUserRolesApiParams,
  EditAdminRolePayload
} from 'src/types';
import { makeUrlBuilder } from '../utils/url';
import http from './http';

const userRoleURL = makeUrlBuilder`/userrole/${'type'}`;
const userRoleNodeAdminURL = makeUrlBuilder`/nodeadmin/userrole/${'type'}`;

export const getRoles = () =>
  http.get<UserRoleInfo[]>(userRoleURL({ type: 'all' }));

export const getCurrentIdentityRoles = (
  params: CurrentIdentityUserRolesApiParams = { draft: false }
) => {
  return http.get<UserRoleInfo[]>(
    `${userRoleURL({ type: 'currentidentity' })}/all`,
    { params }
  );
};

export const getIdentityUserRole = (id: string) =>
  http.get<UserRoleInfo>(userRoleURL({ type: `currentidentity/${id}` }));

export const getCurrentIdentityRolesWithDraft = () =>
  getCurrentIdentityRoles({ draft: true });

export const getRole = (id: string) =>
  http.get<UserRoleInfo>(userRoleURL({ type: id }));

export const editRole = (role: UserRoleInfo) =>
  http.put<UserRoleInfo>(userRoleURL({ type: `edit/${role.id}` }), {
    data: {
      name: role.name,
      descriptiom: role.description,
      ldapGroup: role.ldapGroup,
      businessAccess: role.businessAccess,
      productAccess: role.productAccess
    }
  });

export const approveEditRole = (id: string) =>
  http.put<BackendApiException>(userRoleURL({ type: `approve/${id}` }));

export const rejectEditRole = (id: string) =>
  http.put<BackendApiException>(userRoleURL({ type: `reject/${id}` }));

export const getAdminRoles = (params?: PaginationRequest<{ name?: string }>) =>
  http.get<PaginationResponse<UserRoleInfo>>(userRoleNodeAdminURL(), {
    params
  });

export const getAdminRole = (id: string) =>
  http.get<UserRoleInfo>(userRoleNodeAdminURL({ type: id }));

export const getAllAdminRoles = () =>
  http.get<UserRoleInfo[]>(userRoleNodeAdminURL({ type: 'all' }));

export const getAdminRoleRequestsReceived = () =>
  http.get<AdminRoleRequest[]>(
    userRoleNodeAdminURL({ type: `request/received` })
  );

export const getAdminRoleRequestsSent = () =>
  http.get<AdminRoleRequest[]>(userRoleNodeAdminURL({ type: `request/sent` }));

export const editAdminRole = (id: string, payload: EditAdminRolePayload) =>
  http.put<UserRoleInfo>(userRoleNodeAdminURL({ type: `edit/${id}` }), {
    data: {
      ldapGroup: null,
      name: null,
      descriptiom: null,
      businessAccess: [],
      productAccess: [],
      ...payload
    }
  });

export const approveEditAdminRole = (id: string) =>
  http.put<UserRoleInfo>(userRoleNodeAdminURL({ type: `approve/${id}` }));

export const rejectEditAdminRole = (id: string) =>
  http.put<UserRoleInfo>(userRoleNodeAdminURL({ type: `reject/${id}` }));
