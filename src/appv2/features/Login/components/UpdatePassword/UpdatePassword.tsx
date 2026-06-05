import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import mfaModule, {
  mfaIsSuccessfulSelector
} from 'src/appv2/features/Login/redux/mfa';

import UpdatePasswordForm from './UpdatePasswordForm';
import UpdatePasswordMFAModal from './UpdatePasswordMfaModal';

type UpdatePasswordProps = {
  onSuccess: () => void;
};

function UpdatePassword({ onSuccess }: UpdatePasswordProps) {
  const [submitted, setSubmitted] = useState(false);
  const mfaIsSuccessful = useSelector(mfaIsSuccessfulSelector);

  useEffect(() => {
    if (submitted || mfaIsSuccessful) {
      onSuccess();
    }
  }, [submitted, mfaIsSuccessful, onSuccess]);

  return (
    <>
      <UpdatePasswordMFAModal />
      <UpdatePasswordForm onSubmitted={() => setSubmitted(() => true)} />
    </>
  );
}

export default ({ onSuccess }: UpdatePasswordProps) => (
  <DynamicModuleLoader modules={[mfaModule]}>
    <UpdatePassword onSuccess={onSuccess} />
  </DynamicModuleLoader>
);
