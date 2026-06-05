import {
  VALIDATION_REGEX,
  ValidationPattern
} from 'src/appv2/utils/validation/regex';

// Moved to TS; remains here to ensure backwards compat
export const PASSWORD_VALIDATION_PATTERN =
  VALIDATION_REGEX[ValidationPattern.Password];

// Moved to TS; remains here to ensure backwards compat
export { MfaStatus as MFA_STATUS, ForgetPasswordResponseKind } from 'src/types';
