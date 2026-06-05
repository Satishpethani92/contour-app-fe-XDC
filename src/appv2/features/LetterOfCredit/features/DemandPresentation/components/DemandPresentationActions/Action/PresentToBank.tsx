import React from 'react';
import { Button } from '@contour/ui-templates/components';
import { useSelector } from 'react-redux';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import { useAppI18nContext } from '../../../i18n';

export default ({ onClick }: { onClick: () => void }) => {
  const t = useAppI18nContext();
  const { maker: isMaker } = useSelector(userBusinessActionSelector) || {};
  if (!isMaker) return null;
  return (
    <Button
      label={t('action', {
        context: 'presentToBank'
      })}
      onClick={onClick}
      primary
    />
  );
};
