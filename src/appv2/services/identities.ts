import {
  PaginationRequestParam,
  NodeIdentityInfo,
  NodeIdentitiesResponse,
  NodeDetails,
  NodeIdentityActivityHistory,
  UserInfo
} from 'src/types';
import http from './http';

export const getNodeDetails = () => http.get<NodeDetails>('/bn/nodeinfo');

export const getNodeIdentities = (params?: PaginationRequestParam) =>
  http.get<NodeIdentitiesResponse>('/bn/identities', {
    params
  });

export const getNodeIdentityInfo = (id: string) =>
  http.get<NodeIdentityInfo>(`/bn/identities/${id}`);

export const getNodeIdentityHistory = (id: string) =>
  http.get<NodeIdentityActivityHistory[]>(`/bn/identities/history/${id}`);

export const getNodeIdentityAdminUsers = (id: string) =>
  http.get<UserInfo[]>(`/bn/identities/adminuser/${id}`);
