import React from 'react';
import { useSelector } from 'react-redux';
import { OneTable } from '@contour/ui-templates';
import { Box, Text } from '@contour/ui-templates/components';
import AvatarNameEmail from 'src/appv2/components/AvatarNameEmail';
import Panel from 'src/appv2/components/Panel';
import { getAdminUserPath } from 'src/appv2/features/NodeAdmin/features/Admins/utils';
import { NodeIdentityUser } from 'src/types';
import { useAppI18nContext } from '../i18n';
import { nodeIdentityUsersSelector } from '../redux';

export default () => {
  const t = useAppI18nContext();
  const users = useSelector(nodeIdentityUsersSelector);

  return (
    <Panel
      containerProps={{ pad: 'large' }}
      description={t('adminAccess:help')}
      title={t('adminAccess')}
    >
      <OneTable
        columns={[
          {
            label: t('user'),
            format: (user: NodeIdentityUser) => (
              <AvatarNameEmail {...user} to={getAdminUserPath(user.id)} />
            )
          }
        ]}
        data={users}
      />
      {!users.length && (
        <Box border="horizontal" pad={{ vertical: 'small' }}>
          <Text textAlign="center">{t('noAdminUsers')}</Text>
        </Box>
      )}
    </Panel>
  );
};
