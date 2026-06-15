import { TFunction } from 'react-i18next';
import { MfaActionType, MfaAction } from 'src/types';

export const requestMessage = {
  [`${MfaAction.APPROVE}${MfaAction.ENABLE}`]: 'toast:enableApprove',
  [`${MfaAction.REJECT}${MfaAction.ENABLE}`]: 'toast:enableReject',
  [`${MfaAction.APPROVE}${MfaAction.DISABLE}`]: 'toast:disableApprove',
  [`${MfaAction.REJECT}${MfaAction.DISABLE}`]: 'toast:disableReject'
};

const alertMessage = {
  [`${MfaAction.ENABLE}`]: 'alert:enable',
  [`${MfaAction.DISABLE}`]: 'alert:disable'
};

export const getRequestMessageI18n = (
  t: TFunction,
  approverAction: MfaActionType,
  requestorAction: MfaActionType | null
) => t(requestMessage[`${approverAction}${requestorAction}`]);

export const getAlertMessageI18n = (
  t: TFunction,
  action: MfaActionType | null
) => t(alertMessage[`${action}`]);
