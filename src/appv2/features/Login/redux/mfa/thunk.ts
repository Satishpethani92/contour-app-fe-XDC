import { createAsyncThunk } from '@reduxjs/toolkit';
import { requestResetMFA } from 'src/appv2/services';
import {
  isValid,
  ValidationPattern,
  isEmpty
} from 'src/appv2/utils/validation';
import { Exception, ExceptionMessage } from 'src/types';

export const resetMfaThunk = createAsyncThunk(
  'mfa/thunk/reset-mfa',
  async (username: string, { rejectWithValue }) => {
    let rejectReason: any;
    try {
      await requestResetMFA(username);
    } catch (exception) {
      const { msgId, message } = (exception as any) ?? {};
      rejectReason = rejectWithValue({
        tKey: msgId || message
      });
    }

    return rejectReason;
  }
);

export type MfaVerificationThunkArgs = {
  isOtpOptional?: boolean;
  userTokenInput: string;
  serviceFactory: (token: number) => Promise<void>;
};

export const genericMfaVerificationThunk = createAsyncThunk(
  'mfa/thunk/generic',
  async (
    { isOtpOptional, userTokenInput, serviceFactory }: MfaVerificationThunkArgs,
    { rejectWithValue }
  ) => {
    if (!isOtpOptional && !isValid(ValidationPattern.OTP, userTokenInput)) {
      return rejectWithValue({
        tKey: 'common.error.unauthenticatedCode'
      });
    }
    const tokenValue = parseInt(userTokenInput, 10);
    if (!isOtpOptional && !tokenValue) {
      return rejectWithValue({
        tKey: 'common.error.authenticationCodeRequired'
      });
    }

    let rejectReason: any;

    try {
      await serviceFactory(tokenValue);
    } catch (exception) {
      const { error, msgId, message } = (exception as any) ?? {};
      if (msgId === Exception.invalidOTPValue) {
        rejectReason = rejectWithValue({
          tKey: 'common.error.unauthenticatedCode'
        });
      } else if (
        isEmpty(msgId) &&
        !message.includes(ExceptionMessage.failedRequirement)
      ) {
        rejectReason = rejectWithValue({
          tKey: 'common.error.unauthenticatedCode'
        });
      } else if (error === 500) {
        rejectReason = rejectWithValue({
          tKey: 'common.error.unauthenticatedCode'
        });
      } else {
        rejectReason = rejectWithValue({
          tKey: msgId || message
        });
      }
    }

    return rejectReason;
  }
);
