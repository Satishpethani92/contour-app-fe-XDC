import { LoginPayload, CentralPortalPayload, LastLogin } from 'src/types';
import http from './http';

export const login = (username: string, password: string) =>
  http.post<LoginPayload>('/login', {
    baseURL: '',
    data: {
      username,
      password
    }
  });

export const logout = () =>
  http.post<void>('/logout', {
    baseURL: ''
  });

export const forgetPassword = (email: string, totp?: number | null) => {
  return http.put<CentralPortalPayload>(
    '/centralPortal/current/forgot-password',
    {
      data: {
        email,
        totp
      }
    }
  );
};

export const resetPassword = (token: string, password: string, totp = 0) => {
  return http.post<void>(`/centralPortal/current/reset-password/${token}`, {
    data: {
      password,
      totp
    }
  });
};

export const updatePassword = (
  password: string,
  newPassword: string,
  totp = 0
) => {
  return http.put<void>(`/centralPortal/current/password`, {
    data: {
      password,
      newPassword,
      totp
    }
  });
};

/** @deprecated: migrated to email based username. */
export const recoverUsername = (email: string) => {
  return http.put<CentralPortalPayload>(
    '/centralPortal/current/forgot-username',
    { data: { email } }
  );
};

export const activateUser = (
  token: string,
  displayName: string,
  password: string
) => {
  return http.post<LoginPayload>(`/centralPortal/current/onboard/${token}`, {
    data: { displayName, password }
  });
};

export const verifyTOTP = (totp: number) => {
  return http.put<void>('/user/current/totp', { data: { totp } });
};

export const resetOnboardingToken = (userId: string) =>
  http.put(`/user/${userId}/resetToken`);

export const getLastLoginDetails = () => {
  return http.get<LastLogin>('/centralPortal/current/lastLogin');
};
