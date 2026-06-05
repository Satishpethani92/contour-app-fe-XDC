import React from 'react';
import { Button, ButtonProps } from '@contour/ui-templates/components';
import { Settings } from '@contour/ui-templates/icons';
import { useRouteMatch } from 'react-router-dom';
import { MainRoutes } from 'src/appv2/routes';

type TContourUserSettings = Pick<ButtonProps, 'disabled'>;

const ContourUserSettings = (props: TContourUserSettings) => {
  const { disabled = false } = props;
  const match = useRouteMatch(MainRoutes.COMPANY_SETTINGS);

  if (match) return null;
  /** @todo settings routes */
  return (
    <Button
      plain
      icon={<Settings />}
      href={!disabled ? `${MainRoutes.COMPANY_SETTINGS}/user-roles` : ''}
      disabled={disabled}
    />
  );
};

export default ContourUserSettings;
