import React from 'react';
import { Box, Text, Alert } from '@contour/ui-templates/components';
import Panel from 'src/appv2/components/Panel';
import { useAppI18nContext } from '../i18n';
import { AdminRoleInfoUI } from '../redux';
import AdminRolesRoleLDAP from './AdminRolesRoleLDAP';

type AdminRolesRoleProfileAccessProps = {
  title: string;
  access: boolean;
};

const AdminRolesRoleProfileAccess = ({
  title,
  access
}: AdminRolesRoleProfileAccessProps) => {
  const t = useAppI18nContext();

  return (
    <Box gap="xsmall">
      <Text size="small" weight="bold">
        {title}
      </Text>
      {access ? (
        <Text wordBreak="break-word">{t('adminAccess')}</Text>
      ) : (
        <Text wordBreak="break-word" color="dark-4">
          {t('noPermissions')}
        </Text>
      )}
    </Box>
  );
};

type AdminRolesRoleProfileProps = {
  role: AdminRoleInfoUI;
};

const AdminRolesRoleProfile = ({ role }: AdminRolesRoleProfileProps) => {
  const t = useAppI18nContext();

  return (
    <Panel
      title={t('roleDetails')}
      containerProps={{ pad: 'large', gap: 'medium' }}
    >
      <Box gap="xxlarge" border="between">
        <AdminRolesRoleLDAP role={role} />
        <Box gap="large">
          <Alert message={t('alert:systemRole')} type="info" />
          <Text size="small" color="dark-4">
            {t('permissions')}
          </Text>
          <AdminRolesRoleProfileAccess
            title={t('contourAdmin')}
            access={role.type.SUPERADMIN}
          />
          <AdminRolesRoleProfileAccess
            title={t('identity')}
            access={role.type.IDENTITYADMIN}
          />
        </Box>
      </Box>
    </Panel>
  );
};

export default AdminRolesRoleProfile;
