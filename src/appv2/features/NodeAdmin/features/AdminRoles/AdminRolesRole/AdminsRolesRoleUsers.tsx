import React from 'react';
import { OneTable } from '@contour/ui-templates';
import { Text } from '@contour/ui-templates/components';
import AvatarNameEmail from 'src/appv2/components/AvatarNameEmail';
import Panel from 'src/appv2/components/Panel';
import { getAdminUserPath } from '../../Admins/utils';
import { useAppI18nContext } from '../i18n';
import { AdminRoleInfoUI } from '../redux';

type AdminsRolesRoleUsersProps = {
  role: AdminRoleInfoUI;
};

const AdminsRolesRoleUsers = ({
  role: { users }
}: AdminsRolesRoleUsersProps) => {
  const t = useAppI18nContext();

  return (
    <Panel>
      <OneTable
        data={users}
        columns={[
          {
            label: t('column:user'),
            format: ({ displayName, email, id }) => (
              <AvatarNameEmail
                name={displayName}
                email={email}
                to={getAdminUserPath(id)}
              />
            )
          }
        ]}
      />
      {users.length === 0 && (
        <Text color="dark-3" margin={{ vertical: 'small' }} textAlign="center">
          {t('noUsers')}
        </Text>
      )}
    </Panel>
  );
};

export default AdminsRolesRoleUsers;
