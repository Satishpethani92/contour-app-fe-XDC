import { Values } from './helpers';

export enum Exception {
  // Login msgId
  userDisabled = 'login.user.disabled',
  usernameDuplicated = 'user.username.duplicated',
  invalidActivateUserToken = 'user.onboarding.token.invalid',
  outdatedActivateUserToken = 'user.onboarding.token.outdated',
  invalidEmailId = 'user.onboarding.email.invalid',
  invalidOTPValue = 'user.TOTP.invalid',
  invalidCredentials = 'login.credentials.invalid',
  // Attachment msgId
  pdfIsPasswordProtected = 'attachment.active.content.with.encryption'
  // Please feel free to add any known api exception's msgId prop
}

export enum ExceptionKind {
  // Attachment uploads
  AttachmentsWithJavaScriptException = 'AttachmentsWithJavaScriptException',
  AttachmentsWithAttachmentException = 'AttachmentsWithAttachmentException',
  AttachmentsWithEncryptionException = 'AttachmentsWithEncryptionException'
}

export enum ExceptionMessage {
  // Backend messages
  // Please feel free to add any known api exception's message prop (especially if used in the app logic)
  resetMfaRequested = 'reset_mfa_request_sent',
  otpVerificationError = 'otp_verification_error',
  invalidToken = 'Invalid token',
  failedRequirement = 'Failed requirement',
  numberOfAmendmentNotUnique = '`numberOfAmendment` must be unique',
  // FE error.message
  nodeAdminMissingPermission = 'FE::NodeAdmin_NotPermitted',
  unregisteredUser = 'FE::Unregistered_User'
}

export enum FEException {
  unexpected = 'FEException.unexpected',
  silent = 'FEException.silent',
  missingCurrentIdentity = 'FEException.missingCurrentIdentity'
}

export type BackendApiException = {
  eid: string;
  kind: string;
  message: Values<ExceptionMessage>;
  msgId: Values<Exception>;
  status: boolean;
  timestamp: string;
};

export type ErrorMessage = {
  tKey: string;
  tParams?: Record<string, any>;
};
