import React from 'react';
import { Box, Text, Button } from '@contour/ui-templates/components';
import { useRouteHome } from 'src/appv2/routes';
import { useAppI18nContext } from './i18n';

const ErrorNotFound = () => {
  const t = useAppI18nContext();
  const [goHome] = useRouteHome();

  return (
    <Box fill justify="center" align="center">
      <Text size="5xl" weight="bold" color="brand">
        404
      </Text>
      <Text size="2xl">{t('pageNotFound')}</Text>
      <Button
        primary
        onClick={goHome}
        label={t('backToHome')}
        margin={{ top: 'medium' }}
      />
    </Box>
  );
};

export default ErrorNotFound;
