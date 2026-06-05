import React, { PropsWithChildren } from 'react';
import { OneHeading } from '@contour/ui-templates';
import { Avatar, Box, BoxProps, Text } from '@contour/ui-templates/components';
import { Messages, User } from '@contour/ui-templates/icons';
import Panel from 'src/appv2/components/Panel';
import StatusIndicator from 'src/appv2/components/StatusIndicator';
import { UserRoleInfo } from 'src/types';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import { AdminUserInfoUI } from '../redux';
import { useAppI18nContext } from '../i18n';

type AdminsUserProfileProps = {
  user: AdminUserInfoUI;
};

const AdminsUserProfileContent = ({
  title,
  gap = 'small',
  children
}: PropsWithChildren<Pick<BoxProps, 'gap'> & { title: string }>) => (
  <Box gap={gap}>
    <Text size="small" color="dark-4">
      {title}
    </Text>
    {children}
  </Box>
);

const AdminsUserProfileEmail = ({
  icon,
  text
}: {
  icon: React.ReactElement;
  text: string;
}) => (
  <Box direction="row" gap="small">
    {icon}
    <Text wordBreak="break-word">{text}</Text>
  </Box>
);

const AdminsUserProfileAccess = ({
  title,
  roles
}: {
  title: string;
  roles: UserRoleInfo[];
}) => {
  const t = useAppI18nContext();

  return (
    <Box>
      <Text size="small" weight="bold">
        {title}
      </Text>
      {roles.length ? (
        roles.map(({ name }) => (
          <Text key={name} margin={{ bottom: 'xsmall' }} wordBreak="break-word">
            {name}
          </Text>
        ))
      ) : (
        <Text wordBreak="break-word" color="dark-4">
          {t('noPermissions')}
        </Text>
      )}
    </Box>
  );
};

const AdminsUserProfile = ({
  user: { name, email, status, lastActivityTimestamp, roles }
}: AdminsUserProfileProps) => {
  const t = useAppI18nContext();

  return (
    <Panel containerProps={{ pad: 'large' }}>
      <Box gap="xlarge" border="between">
        <Box gap="xsmall">
          <Avatar size="large">{name}</Avatar>
          <OneHeading level="3">{name}</OneHeading>
          {!status.none && <StatusIndicator state={status} type="active" />}
          <Text size="small" color="dark-3">
            {t('lastActivityOn', {
              context: status.state,
              date: formatDateTime(
                lastActivityTimestamp,
                DateTimeFormat.LongDate
              )
            })}
          </Text>
        </Box>
        <AdminsUserProfileContent title={t('about')}>
          <AdminsUserProfileEmail icon={<User />} text={email} />
          <AdminsUserProfileEmail icon={<Messages />} text={email} />
        </AdminsUserProfileContent>
        <AdminsUserProfileContent title={t('permissions')} gap="large">
          <AdminsUserProfileAccess title={t('adminAccess')} roles={roles} />
        </AdminsUserProfileContent>
      </Box>
    </Panel>
  );
};

export default AdminsUserProfile;
