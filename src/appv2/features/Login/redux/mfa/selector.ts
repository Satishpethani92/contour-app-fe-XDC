import { createSelector } from '@reduxjs/toolkit';
import {
  IDENTIFIER,
  MfaSliceState,
  MfaUseCase,
  MfaProtectedFeature,
  SetupPayload,
  VerificationPayload,
  ResetPasswordPayload,
  UpdatePasswordPayload
} from './common';

export const stateSelector = (state: MfaSliceState) => state[IDENTIFIER];

export const mfaRejectReasonSelector = createSelector(
  stateSelector,
  module => module.state?.reason
);

export const mfaResetIsRequestedSelector = createSelector(
  stateSelector,
  module => module.state?.type === 'reset'
);

export const mfaIsSuccessfulSelector = createSelector(
  stateSelector,
  module => module.state?.type === 'success'
);

export const mfaIsCompleteSelector = createSelector(
  mfaResetIsRequestedSelector,
  mfaIsSuccessfulSelector,
  (isResetRequested, isSuccessful) => isResetRequested || isSuccessful
);

export const setupMfaSelector = createSelector(
  stateSelector,
  mfaIsCompleteSelector,
  (module, isComplete) => {
    if (isComplete) {
      return null;
    }
    const { service } = module;
    if (!service) {
      return null;
    }
    const { type, ...payload } = service;
    return type === MfaUseCase.setup ? (payload as SetupPayload) : null;
  }
);

export const verifyMfaSelector = createSelector(
  stateSelector,
  mfaIsCompleteSelector,
  (module, isComplete) =>
    !isComplete && module.service?.type === MfaUseCase.verification
      ? module.service.feature
      : null
);

export const loginVerifyMfaSelector = createSelector(verifyMfaSelector, mfa => {
  if (!mfa) {
    return null;
  }
  const { name, ...rest } = mfa;
  return name === MfaProtectedFeature.login
    ? (rest as VerificationPayload)
    : null;
});

export const forgetPasswordVerifyMfaSelector = createSelector(
  verifyMfaSelector,
  mfa => {
    if (!mfa) {
      return null;
    }
    const { name, ...rest } = mfa;
    return name === MfaProtectedFeature.forgetPassword
      ? (rest as VerificationPayload)
      : null;
  }
);

export const resetPasswordVerifyMfaSelector = createSelector(
  verifyMfaSelector,
  mfa => {
    if (!mfa) {
      return null;
    }
    const { name, ...rest } = mfa;
    return name === MfaProtectedFeature.resetPassword
      ? (rest as ResetPasswordPayload)
      : null;
  }
);

export const updatePasswordVerifyMfaSelector = createSelector(
  verifyMfaSelector,
  mfa => {
    if (!mfa) {
      return null;
    }
    const { name, ...rest } = mfa;
    return name === MfaProtectedFeature.updatePassword
      ? (rest as UpdatePasswordPayload)
      : null;
  }
);
