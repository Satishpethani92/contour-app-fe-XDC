/* eslint-disable import/prefer-default-export */
import { Exception, ExceptionMessage } from 'src/types';

const defaultI18n = 'error.unknownError';

const errorI18nMap: {
  [msg in ExceptionMessage | Exception]?: string;
} = {
  [Exception.userDisabled]: 'error.accountLocked',
  [Exception.invalidCredentials]: 'error.invalidUsernameOrPassword',
  [ExceptionMessage.otpVerificationError]: 'error.otpVerificationError',
  [ExceptionMessage.nodeAdminMissingPermission]:
    'error.missingNodeAdminPermission',
  [ExceptionMessage.unregisteredUser]: 'error.unregisteredUser'
};

export const getErrorI18n = (msgId?: Exception, msg?: ExceptionMessage) =>
  (msgId && errorI18nMap[msgId]) ?? (msg && errorI18nMap[msg]) ?? defaultI18n;
