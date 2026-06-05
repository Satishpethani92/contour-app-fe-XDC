import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { mfaResetIsRequestedSelector } from 'src/appv2/features/Login/redux/mfa';
import { Button, Text } from '@contour/ui-templates/components';
import { MFARequestSentMessage } from './components';

function LoginMfaResetRequestSent() {
  const { t } = useTranslation();
  const mfaResetRequested = useSelector(mfaResetIsRequestedSelector);

  return mfaResetRequested ? (
    <MFARequestSentMessage>
      <Button onClick={() => window.location.reload()}>
        <Text color="brand" weight="bold">
          {t('common.button.backToLogin')}
        </Text>
      </Button>
    </MFARequestSentMessage>
  ) : null;
}

export default LoginMfaResetRequestSent;
