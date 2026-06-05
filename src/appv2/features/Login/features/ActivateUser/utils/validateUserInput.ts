import {
  isValid as isV,
  ValidationPattern
} from 'src/appv2/utils/validation/regex';
import { isEmpty, isMatch } from 'src/appv2/utils/validation';

export enum ValidationError {
  usernameDuplicated = 'features.Public.ActivateUser.ActivateUserForm.error.usernameIsTaken',
  fullnameMissing = 'features.Public.ActivateUser.ActivateUserForm.error.missingFullname',
  fullnameInvalid = 'features.Public.ActivateUser.ActivateUserForm.error.invalidFullname',
  passwordMissing = 'features.Public.ActivateUser.ActivateUserForm.error.missingPassword',
  passwordInvalid = 'features.Public.ActivateUser.ActivateUserForm.error.invalidPassword',
  passwordMismatch = 'features.Public.error.unmatchedPassword'
}

export const isValid = (
  fullname: string,
  password: string,
  confirmPassword: string
): ValidationError | null => {
  if (isEmpty(fullname)) {
    return ValidationError.fullnameMissing;
  }
  if (!isV(ValidationPattern.Fullname, fullname)) {
    return ValidationError.fullnameInvalid;
  }

  if (isEmpty(password)) {
    return ValidationError.passwordMissing;
  }
  if (!isV(ValidationPattern.Password, password)) {
    return ValidationError.passwordInvalid;
  }
  if (!isMatch(password, confirmPassword)) {
    return ValidationError.passwordMismatch;
  }

  return null;
};
