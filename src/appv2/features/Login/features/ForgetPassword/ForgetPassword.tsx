import React, { useCallback, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import {
  Scaffold,
  MFARequestSentMessage
} from 'src/appv2/features/Login/components';
import mfaModule, {
  resetModule,
  mfaIsSuccessfulSelector,
  mfaResetIsRequestedSelector
} from 'src/appv2/features/Login/redux/mfa';
import VerifyMfa from './ForgetPasswordVerifyMfaModal';
import ForgetPasswordForm from './ForgetPasswordForm';
import ForgetPasswordSuccessPage from './ForgetPasswordSuccessPage';
import { AppI18nProvider, translations } from '../../i18n';
import { useAppDispatch } from 'src/store';

const ForgetPasswordMain = () => {
  const [dispatch] = useAppDispatch();
  const [submitted, setSubmitted] = useState<boolean>(false);
  const mfaSuccessful = useSelector(mfaIsSuccessfulSelector);
  const mfaResetRequested = useSelector(mfaResetIsRequestedSelector);
  const resetSuccessState = useCallback(() => {
    setSubmitted(false);
    dispatch(resetModule());
  }, [dispatch]);

  const content = useMemo(() => {
    if (submitted || mfaSuccessful) {
      return <ForgetPasswordSuccessPage onReturn={resetSuccessState} />;
    }

    if (mfaResetRequested) {
      return <MFARequestSentMessage />;
    }

    return (
      <ForgetPasswordForm
        onSubmitted={() => {
          setSubmitted(() => true);
        }}
      />
    );
  }, [submitted, mfaSuccessful, mfaResetRequested, resetSuccessState]);

  return <Scaffold modal={<VerifyMfa />} main={content} />;
};

export default () => (
  <DynamicModuleLoader modules={[mfaModule]}>
    <AppI18nProvider namespace="ForgetPassword" resources={translations}>
      <ForgetPasswordMain />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
