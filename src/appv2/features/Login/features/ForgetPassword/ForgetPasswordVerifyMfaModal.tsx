import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import { forgetPassword } from 'src/appv2/services';
import { MfaVerifyModal } from 'src/appv2/features/Login/components';
import {
  resetModule,
  resetMfaThunk,
  genericMfaVerificationThunk,
  mfaRejectReasonSelector,
  forgetPasswordVerifyMfaSelector
} from 'src/appv2/features/Login/redux/mfa';
import { OneLoader } from '@contour/ui-templates';

function ForgetPasswordMFAModal() {
  const [dispatch, pending] = useAppDispatch();
  const [cancelDispatch] = useAppDispatch();
  const { t } = useTranslation();
  const mfa = useSelector(forgetPasswordVerifyMfaSelector);
  const mfaError = useSelector(mfaRejectReasonSelector);

  return mfa ? (
    <OneLoader loading={pending} full overlay>
      <MfaVerifyModal
        isOtpOptional={true}
        errorMessage={mfaError && t(mfaError.tKey, mfaError.tParams)}
        onCancel={() => {
          cancelDispatch(resetModule());
        }}
        onSubmitOTP={token => {
          dispatch(
            genericMfaVerificationThunk({
              isOtpOptional: true,
              serviceFactory: async otp => {
                forgetPassword(mfa.username, otp);
              },
              userTokenInput: token ?? ''
            })
          );
        }}
        onResetMFARequested={() => {
          dispatch(resetMfaThunk(mfa.username));
        }}
      />
    </OneLoader>
  ) : null;
}

export default ForgetPasswordMFAModal;
