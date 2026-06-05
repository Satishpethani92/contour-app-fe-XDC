/* eslint-disable import/prefer-default-export */
import {
  isValid as isV,
  ValidationPattern,
  isEmpty,
  isMatch
} from 'src/appv2/utils/validation';
import { ValidationErrorKey } from '../enums';

export const isValid = (
  currentPassword: string,
  password: string,
  confirm: string
) => {
  if (isEmpty(currentPassword)) {
    return ValidationErrorKey.noCurrentPassword;
  }
  if (isEmpty(password)) {
    return ValidationErrorKey.noPassword;
  }
  if (!isV(ValidationPattern.Password, password)) {
    return ValidationErrorKey.invalidPassword;
  }
  if (!isMatch(password, confirm)) {
    return ValidationErrorKey.mismatchPassword;
  }
  return null;
};
