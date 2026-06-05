export enum GeneralErrorKey {
  otpVerificationFailed = 'common.error.otpVerificationError',
  invalidRequestToken = 'features.Public.ResetPassword.error.invalidToken',
  inputValidationError = 'common.error.validationError',
  unknown = 'features.Public.ResetPassword.error.default'
}

export enum ValidationErrorKey {
  noPassword = 'features.Public.error.enterNewPassword',
  invalidPassword = 'features.Public.error.invalidPassword',
  mismatchPassword = 'features.Public.error.unmatchedPassword'
}
