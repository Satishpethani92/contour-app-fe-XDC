import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ErrorMessage } from 'src/types';
import {
  IDENTIFIER,
  MfaState,
  MfaUseCase,
  MfaProtectedFeature,
  ResetPasswordPayload,
  SetupPayload,
  VerificationPayload,
  UpdatePasswordPayload
} from './common';
import { resetMfaThunk, genericMfaVerificationThunk } from './thunk';

const initialState: MfaState = {
  state: null
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    resetModule(state) {
      state.state = null;
      state.service = null;
    },
    resetRequestedException(state) {
      state.state = { type: 'reset' };
      state.service = null;
    },
    requiresSetup(
      state,
      {
        payload: { username, secretQr, secretString }
      }: PayloadAction<SetupPayload>
    ) {
      state.state = null;
      state.service = {
        type: MfaUseCase.setup,
        secretQr,
        secretString,
        username
      };
    },
    loginRequriesMfa(
      state,
      { payload: { username } }: PayloadAction<VerificationPayload>
    ) {
      state.state = null;
      state.service = {
        type: MfaUseCase.verification,
        feature: {
          name: MfaProtectedFeature.login,
          username
        }
      };
    },
    forgetPasswordRequiresMfa(
      state,
      { payload: { username } }: PayloadAction<VerificationPayload>
    ) {
      state.state = null;
      state.service = {
        type: MfaUseCase.verification,
        feature: {
          name: MfaProtectedFeature.forgetPassword,
          username
        }
      };
    },
    resetPasswordRequiresMfa(
      state,
      { payload: { token, password } }: PayloadAction<ResetPasswordPayload>
    ) {
      state.state = null;
      state.service = {
        type: MfaUseCase.verification,
        feature: {
          name: MfaProtectedFeature.resetPassword,
          token,
          password
        }
      };
    },
    updatePasswordRequiresMfa(
      state,
      {
        payload: { currentPassword, password }
      }: PayloadAction<UpdatePasswordPayload>
    ) {
      state.state = null;
      state.service = {
        type: MfaUseCase.verification,
        feature: {
          name: MfaProtectedFeature.updatePassword,
          currentPassword,
          password
        }
      };
    }
  },
  extraReducers: builder => {
    builder
      .addCase(resetMfaThunk.pending, state => {
        state.state = { type: 'pending' };
      })
      .addCase(resetMfaThunk.rejected, (state, { payload }) => {
        state.state = {
          type: 'rejected',
          reason: payload as ErrorMessage
        };
      })
      .addCase(resetMfaThunk.fulfilled, state => {
        state.state = {
          type: 'reset'
        };
      });

    builder
      .addCase(genericMfaVerificationThunk.pending, state => {
        state.state = { type: 'pending' };
      })
      .addCase(genericMfaVerificationThunk.rejected, (state, { payload }) => {
        state.state = {
          type: 'rejected',
          reason: payload as ErrorMessage
        };
      })
      .addCase(genericMfaVerificationThunk.fulfilled, state => {
        state.state = {
          type: 'success'
        };
      });
  }
});

const { actions, reducer } = slice;

export const {
  resetModule,
  resetRequestedException,
  loginRequriesMfa,
  forgetPasswordRequiresMfa,
  resetPasswordRequiresMfa,
  updatePasswordRequiresMfa,
  requiresSetup
} = actions;

export default reducer;
