import React from 'react';
import { Box, Text } from '@contour/ui-templates/components';
import { VisibilityOff } from '@contour/ui-templates/icons';
import { Trans, useTranslation } from 'react-i18next';
import withHomeLayout from 'src/appv2/containers/Common/HomeLayout';
import HR from 'src/appv2/components/HR';
import ContourUserSettings from 'src/appv2/components/ContourUserSettings';
import { useSelector } from 'react-redux';
import { isIdentityAdminSelector } from 'src/appv2/modules/user';

const NoProductAccess = () => {
  const { t } = useTranslation();
  const isIdentityAdmin = useSelector(isIdentityAdminSelector);

  const identityInstruction = [
    ['common.label.goSetting', <>Go to {{ name: 'Settings' }}.</>],
    [
      'common.label.selectProfile',
      <>Under {{ name: 'Users' }}, select your own user profile.</>
    ],
    [
      'common.label.editUserRoles',
      <>Click the {{ name: 'Edit' }} button to add the necessary user roles.</>
    ],
    [
      'common.label.updateRequest',
      <>Click the {{ name: 'Update' }} button to request for approval.</>
    ]
  ];
  return (
    <>
      <Box justify="center" align="center" height="100%">
        <Box
          gap="small"
          width={{
            max: '610px',
            width: '100%'
          }}
        >
          <Box
            justify="center"
            align="center"
            background="lightBlue"
            width="72px"
            height="72px"
            margin={{ horizontal: 'auto' }}
            round="50%"
          >
            <VisibilityOff color="white" size="large" />
          </Box>
          <Text margin={{ horizontal: 'small' }} size="xlarge">
            {t('common.error.noPermission')}
          </Text>
          <Text margin={{ horizontal: 'medium' }}>
            {t('common.error.supportMessage')}
          </Text>
          <HR margin="small" />
          <Text margin={{ left: 'medium' }}>
            {t('common.label.identityAdministrator')}
          </Text>

          <Box margin={{ left: 'medium' }} pad={{ left: 'small' }}>
            {identityInstruction.map((item, index) => {
              return (
                <Box style={{ display: 'inline' }} key={index}>
                  &bull; <Trans i18nKey={item[0]}>{item[1]} </Trans>{' '}
                  {item[0] === 'common.label.goSetting' && (
                    <ContourUserSettings disabled={!isIdentityAdmin} />
                  )}
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default withHomeLayout(NoProductAccess);
