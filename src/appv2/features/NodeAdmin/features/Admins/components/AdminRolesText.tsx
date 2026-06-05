import React from 'react';
import { Text } from '@contour/ui-templates/components';
import { useAppI18nContext } from '../i18n';
import { AdminUserInfoUI } from '../redux';

type AdminRolesTextProps = {
  user: AdminUserInfoUI;
};

export const AdminRolesText = ({ user: { type } }: AdminRolesTextProps) => {
  const t = useAppI18nContext();

  return (
    <Text>
      {type?.state?.map((state, index) => (
        <React.Fragment key={index}>
          {index > 0 && index < type.state.length && ', '}
          <Text truncate>{t('userType', { context: state })}</Text>
        </React.Fragment>
      ))}
    </Text>
  );
};
