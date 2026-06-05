import React, { useState } from 'react';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { useSelector } from 'react-redux';
import mfaModule, {
  mfaIsSuccessfulSelector
} from 'src/appv2/features/Login/redux/mfa';
import { Scaffold } from 'src/appv2/features/Login/components';
import ActivateUserForm from './ActivateUserForm';
import ActivateUserSuccess from './ActivateUserSuccess';
import ActivateUserSetupMFAModal from './ActivateUserSetupMFAModal';

const ActivateUser = () => {
  const [onBoardWasSuccessful, setOnBoardWasSuccessful] = useState(false);
  const mfaSuccessful = useSelector(mfaIsSuccessfulSelector);

  return (
    <Scaffold
      modal={<ActivateUserSetupMFAModal />}
      main={
        onBoardWasSuccessful || mfaSuccessful ? (
          <ActivateUserSuccess />
        ) : (
          <ActivateUserForm
            onSubmitted={() => setOnBoardWasSuccessful(() => true)}
          />
        )
      }
    />
  );
};

export default () => (
  <DynamicModuleLoader modules={[mfaModule]}>
    <ActivateUser />
  </DynamicModuleLoader>
);
