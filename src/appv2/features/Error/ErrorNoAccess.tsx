import React from 'react';
import { Box, Text, Button } from '@contour/ui-templates/components';
import { Lock } from '@contour/ui-templates/icons';
import { useAppI18nContext } from './i18n';
import { useHistory } from 'react-router-dom';

const ErrorNoAccess = () => {
  const t = useAppI18nContext();
  const { goBack } = useHistory();

  return (
    <Box fill justify="center" align="center" gap="small">
      <Box
        justify="center"
        align="center"
        background="lightBlue"
        width="72px"
        height="72px"
        round="50%"
      >
        <Lock color="white" size="large" />
      </Box>
      <Text size="xxlarge">{t('noPermission')}</Text>
      <Text>{t('supportMessage')}</Text>
      <Button primary onClick={() => goBack()} label={t('back')} />
    </Box>
  );
};

export default ErrorNoAccess;
