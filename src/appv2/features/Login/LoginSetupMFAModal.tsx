import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import {
  resetModule,
  genericMfaVerificationThunk,
  setupMfaSelector,
  mfaRejectReasonSelector
} from 'src/appv2/features/Login/redux/mfa';
import { confirmMFASetup } from 'src/appv2/services';
import { MfaSetupModal } from 'src/appv2/features/Login/components';
import { OneLoader } from '@contour/ui-templates';

function LoginSetupMFAModal() {
  const [dispatch, pending] = useAppDispatch();
  const [cancelDispatch] = useAppDispatch();
  const { t } = useTranslation();
  const mfa = useSelector(setupMfaSelector);
  const errorMessage = useSelector(mfaRejectReasonSelector);
  return mfa ? (
    <OneLoader loading={pending} full overlay>
      <MfaSetupModal
        errorMessage={
          errorMessage?.tKey && t(errorMessage.tKey, errorMessage.tParams)
        }
        mfaSecretQR={mfa.secretQr}
        mfaSecretString={mfa.secretString}
        onCancel={() => {
          cancelDispatch(resetModule());
        }}
        onSubmit={value => {
          dispatch(
            genericMfaVerificationThunk({
              userTokenInput: value,
              serviceFactory: otp => confirmMFASetup(otp)
            })
          );
        }}
      />
    </OneLoader>
  ) : null;
}

export default LoginSetupMFAModal;
