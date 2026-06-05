/* eslint-disable import/prefer-default-export */
import React, { PropsWithChildren } from 'react';
import { useTranslation } from 'react-i18next';
import { Anchor, Box, Text } from '@contour/ui-templates/components';
import { MainRoutes } from 'src/appv2/routes';
import { ScaffoldContent } from './Scaffold';

export const MFARequestSentMessage = ({
  children
}: PropsWithChildren<object>) => {
  const { t } = useTranslation();
  return (
    <ScaffoldContent title={t('common.text.mfaRequestSent')}>
      <Box gap="small">
        <Text color="text-xweak" size="small">
          {t('common.text.requestSentToAdmin')}{' '}
          {t('common.text.emailNotification')}
        </Text>
        <Text color="text-xweak" size="small">
          {t('common.text.contactCompanyAdminForUpdates')}
        </Text>
      </Box>
      <Box fill="horizontal">
        {children ?? (
          <Anchor
            color="currentColor"
            label={t('common.button.backToLogin')}
            href={MainRoutes.LOGIN}
          />
        )}
      </Box>
    </ScaffoldContent>
  );
};
