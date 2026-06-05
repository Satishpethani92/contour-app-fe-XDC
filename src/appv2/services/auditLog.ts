import {
  AuditLogContent,
  AuditLogRequest,
  PaginationResponse,
  PaginationRequestWithParam
} from 'src/types';
import http from './http';
import { makeUrlBuilder } from 'src/appv2/utils/url';

const auditLogNodeAdminURL = makeUrlBuilder`/nodeadmin/auditTrail/${'type'}`;

export const auditLogList = (
  request: PaginationRequestWithParam<AuditLogRequest>
) =>
  http.post<PaginationResponse<AuditLogContent>>(
    auditLogNodeAdminURL({ type: 'list' }),
    {
      data: request
    }
  );

export const exportAuditLog = (request?: AuditLogRequest) => {
  return http.post(auditLogNodeAdminURL({ type: 'csv' }), {
    data: request,
    withCredentials: true,
    responseType: 'blob'
  });
};
