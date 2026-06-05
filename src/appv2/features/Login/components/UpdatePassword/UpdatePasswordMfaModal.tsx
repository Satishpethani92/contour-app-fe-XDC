import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import { MfaVerifyModal } from 'src/appv2/features/Login/components';
import {
  resetModule,
  updatePasswordVerifyMfaSelector,
  mfaRejectReasonSelector,
  genericMfaVerificationThunk
} from 'src/appv2/features/Login/redux/mfa';
import { updatePassword } from 'src/appv2/services';
import { OneLoader } from '@contour/ui-templates';

export function UpdatePasswordMfaModal() {
  const [dispatch, pending] = useAppDispatch();
  const [cancelDispatch] = useAppDispatch();
  const { t } = useTranslation();
  const mfa = useSelector(updatePasswordVerifyMfaSelector);
  const rejectReason = useSelector(mfaRejectReasonSelector);
  return mfa ? (
    <OneLoader loading={pending} full overlay>
      <MfaVerifyModal
        errorMessage={
          rejectReason?.tKey && t(rejectReason.tKey, rejectReason.tParams)
        }
        onCancel={() => {
          cancelDispatch(resetModule());
        }}
        onSubmitOTP={userInput => {
          dispatch(
            genericMfaVerificationThunk({
              serviceFactory: otp =>
                updatePassword(mfa.currentPassword, mfa.password, otp),
              userTokenInput: userInput ?? ''
            })
          );
        }}
      />
    </OneLoader>
  ) : null;
}

export default UpdatePasswordMfaModal;
