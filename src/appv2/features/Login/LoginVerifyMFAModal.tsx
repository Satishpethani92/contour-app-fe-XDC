import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import { verifyTOTP } from 'src/appv2/services';
import { MfaVerifyModal } from 'src/appv2/features/Login/components';
import {
  resetModule,
  resetMfaThunk,
  genericMfaVerificationThunk,
  loginVerifyMfaSelector,
  mfaRejectReasonSelector
} from 'src/appv2/features/Login/redux/mfa';
import { OneLoader } from '@contour/ui-templates';

export function LoginVerifyMFAModal() {
  const [dispatch, pending] = useAppDispatch();
  const [cancelDispatch] = useAppDispatch();
  const { t } = useTranslation();
  const mfa = useSelector(loginVerifyMfaSelector);
  const errorMessage = useSelector(mfaRejectReasonSelector);

  return mfa ? (
    <OneLoader loading={pending} full overlay>
      <MfaVerifyModal
        errorMessage={
          errorMessage?.tKey && t(errorMessage.tKey, errorMessage.tParams)
        }
        onCancel={() => {
          cancelDispatch(resetModule());
        }}
        onResetMFARequested={() => {
          dispatch(resetMfaThunk(mfa.username));
        }}
        onSubmitOTP={token => {
          dispatch(
            genericMfaVerificationThunk({
              userTokenInput: token ?? '',
              serviceFactory: otp => verifyTOTP(otp)
            })
          );
        }}
      />
    </OneLoader>
  ) : null;
}

export default LoginVerifyMFAModal;
