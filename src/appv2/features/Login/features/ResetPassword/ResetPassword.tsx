import React from 'react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { Scaffold } from 'src/appv2/features/Login/components';
import mfaModule, {
  mfaIsSuccessfulSelector
} from 'src/appv2/features/Login/redux/mfa';

import ResetPasswordForm from './ResetPasswordForm';
import ResetPasswordSuccessPage from './ResetPasswordSuccessPage';
import ResetPasswordMFAModal from './ResetPasswordMfaModal';

function ResetPassword() {
  const [submitted, setSubmitted] = useState(false);
  const mfaIsSuccessful = useSelector(mfaIsSuccessfulSelector);

  return (
    <Scaffold
      modal={<ResetPasswordMFAModal />}
      main={
        submitted || mfaIsSuccessful ? (
          <ResetPasswordSuccessPage />
        ) : (
          <ResetPasswordForm onSubmitted={() => setSubmitted(() => true)} />
        )
      }
    />
  );
}

export default () => (
  <DynamicModuleLoader modules={[mfaModule]}>
    <ResetPassword />
  </DynamicModuleLoader>
);
