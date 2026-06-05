import { httpService } from '../../../../../../services';

export const RESET_MFA_ACTION_TYPE = {
  REQUEST: 'REQUEST',
  APPROVE: 'APPROVE',
  REJECT: 'REJECT'
};

export const resetMFAActions = {
  [RESET_MFA_ACTION_TYPE.REQUEST]:
    httpService.requestResetMFAByAdmin.bind(httpService),
  [RESET_MFA_ACTION_TYPE.APPROVE]:
    httpService.approveMFAResetRequest.bind(httpService),
  [RESET_MFA_ACTION_TYPE.REJECT]:
    httpService.rejectMFAResetRequest.bind(httpService)
};

export const MFA_SETTINGS_STATUS = {
  ENABLE: 'ENABLE',
  PENDING_ENABLE: 'PENDING_ENABLE',
  DISABLE: 'DISABLE',
  PENDING_DISABLE: 'PENDING_DISABLE'
};

export const MFA_SETTINGS_ACTION_TYPE = {
  ENABLE: 'ENABLE',
  DISABLE: 'DISABLE',
  APPROVE: 'APPROVE',
  REJECT: 'REJECT'
};

export const mfaSettingsActions = {
  [MFA_SETTINGS_ACTION_TYPE.ENABLE]: httpService.enableMFA.bind(httpService),
  [MFA_SETTINGS_ACTION_TYPE.DISABLE]: httpService.disableMFA.bind(httpService),
  [MFA_SETTINGS_ACTION_TYPE.APPROVE]: httpService.approveMFA.bind(httpService),
  [MFA_SETTINGS_ACTION_TYPE.REJECT]: httpService.rejectMFA.bind(httpService)
};
