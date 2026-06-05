import makeUrlBuilder from 'src/appv2/utils/url';
import {
  BackendApiException,
  CentralPortalPayload,
  MFASettingsStatus,
  RequestResetMFAPayload
} from 'src/types';
import http from './http';

const mfaNodeAdminURL = makeUrlBuilder`nodeadmin/mfa/${'type'}`;
const centralPortalURL = makeUrlBuilder`centralPortal/current/${'type'}`;
const mfaAdminURL = makeUrlBuilder`/admin/mfa/${'type'}`;

export const getMFAStatus = () => {
  return http.get<MFASettingsStatus>(mfaAdminURL({ type: 'status' }));
};

export const disableMFA = () => {
  return http.post<void>(mfaNodeAdminURL({ type: 'disable' }));
};

export const enableMFA = () => {
  return http.post<void>(mfaNodeAdminURL({ type: 'enable' }));
};

export const approveMFA = () => {
  return http.put<void>(mfaNodeAdminURL({ type: 'approve' }));
};

export const rejectMFA = () => {
  return http.put<void>(mfaNodeAdminURL({ type: 'reject' }));
};

export const requestResetMFAByAdmin = (userId: string) => {
  return http.put<RequestResetMFAPayload>(
    mfaNodeAdminURL({ type: `resetMFA/request/${userId}` })
  );
};

export const approveResetMFA = (userId: string) => {
  return http.put<BackendApiException>(
    mfaNodeAdminURL({ type: `resetMFA/approve/${userId}` })
  );
};

export const rejectResetMFA = (userId: string) => {
  return http.put<BackendApiException>(
    mfaNodeAdminURL({ type: `resetMFA/reject/${userId}` })
  );
};

export const requestResetMFA = (username: string) => {
  return http.post<CentralPortalPayload>(
    centralPortalURL({ type: `resetMfa/${username}` })
  );
};

export const confirmMFASetup = (totp: number) => {
  return http.put<void>(centralPortalURL({ type: `mfaEnable` }), {
    data: { totp }
  });
};
