import { Values } from 'src/types';

export const ValidationPattern = {
  Password: 'PASSWORD',
  Fullname: 'FULLNAME',
  Email: 'EMAIL',
  OTPUserInput: 'OTP_USER_INPUT',
  OTP: 'OTP',
  ActivateUserToken: 'ACTIVATION_TOKEN',
  ResetPasswordToken: 'RESET_TOKEN',
  DateFormatted: 'DATE_FORMATTED'
} as const;

export type RegexValidationPattern = Values<typeof ValidationPattern>;

export const VALIDATION_REGEX = {
  [ValidationPattern.Password]:
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*[\d!"#$%&'()*+,-./:;<=>?@[\\\]^_`{|}~])[A-Za-z\d!"#$%&'()*+,-./:;<=>?@[\\\]^_`{|}~]{8,}$/,
  [ValidationPattern.Fullname]: /^[a-z,.'-]{2,}(?: [a-z,.'-]+){0,8}$/i,
  // Allows min of 6 characters and max of 254 characters
  [ValidationPattern.Email]:
    /^(?=.{6,254}$)\w+([-.]\w+)*([-])*@\w+([-.]\w+)*\.\w{2,10}$/,
  // Allows empty string (eg. backspace all characters)
  [ValidationPattern.OTPUserInput]: /^\d*$/,
  [ValidationPattern.OTP]: /^\d{6}$/,
  [ValidationPattern.ActivateUserToken]:
    /\b[0-9a-f]{8}\b-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-\b[0-9a-f]{12}\b/,
  [ValidationPattern.ResetPasswordToken]: /[a-f0-9]{64}/,
  [ValidationPattern.DateFormatted]: /^\d{4}-\d{2}-\d{2}.*$/
};

export const isValid = (pattern: RegexValidationPattern, value: string) =>
  VALIDATION_REGEX[pattern].test(value);
