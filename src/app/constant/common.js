export const MAX_FILE_UPLOAD_SIZE = 7000000; // 7MB

export const ERROR = {
  reset_mfa_request_sent: 'reset_mfa_request_sent',
  otp_verification_error: 'otp_verification_error',
  invalid_token: 'Invalid token'
};

export const ACTION_CONFIRM_BY = {
  PREVIEW: 'PREVIEW',
  MODAL: 'MODAL'
};

export const MIME_TYPE = {
  pdf: 'application/pdf'
};

export const UUID_PATTERN =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
