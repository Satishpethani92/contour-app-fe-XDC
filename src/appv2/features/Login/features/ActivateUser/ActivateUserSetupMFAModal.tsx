import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import {
  resetModule,
  genericMfaVerificationThunk,
  mfaRejectReasonSelector,
  setupMfaSelector
} from 'src/appv2/features/Login/redux/mfa';
import { MfaSetupModal } from 'src/appv2/features/Login/components';
import { confirmMFASetup } from 'src/appv2/services';
import { OneLoader } from '@contour/ui-templates';

function ActivateUserSetupMFAModal() {
  const [dispatch, pending] = useAppDispatch();
  const [cancelDispatch] = useAppDispatch();
  const { t } = useTranslation();
  const mfa = useSelector(setupMfaSelector);
  const rejectReason = useSelector(mfaRejectReasonSelector);

  return mfa ? (
    <OneLoader loading={pending} full overlay>
      <MfaSetupModal
        errorMessage={
          rejectReason?.tKey && t(rejectReason.tKey, rejectReason.tParams)
        }
        mfaSecretQR={mfa.secretQr}
        mfaSecretString={mfa.secretString}
        onCancel={() => {
          cancelDispatch(resetModule());
        }}
        onSubmit={input => {
          dispatch(
            genericMfaVerificationThunk({
              userTokenInput: input,
              serviceFactory: otp => confirmMFASetup(otp)
            })
          );
        }}
      />
    </OneLoader>
  ) : null;
}

export default ActivateUserSetupMFAModal;
