import React from 'react';
import { Button } from '@contour/ui-templates/components';
import { ButtonExtendedProps } from '@contour/ui-templates/components';
import { Add } from '@contour/ui-templates/icons';
import { useAppI18nContext } from '../../../i18n';

export default (props: ButtonExtendedProps) => {
  const t = useAppI18nContext();
  return (
    <Button
      icon={<Add />}
      label={t('modal:addAdminUsers')}
      primary
      {...props}
    />
  );
};
