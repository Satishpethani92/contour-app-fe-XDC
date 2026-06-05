import React from 'react';
import { Box } from '@contour/ui-templates/components';
import ContourUserSettings from 'src/appv2/components/ContourUserSettings';
import HelpLink from 'src/appv2/components/ContourHelpLink';
import AvatorDrop from 'src/appv2/components/HeaderAvatarDrop';
import { useSelector } from 'react-redux';
import { isIdentityAdminSelector } from 'src/appv2/modules/user';

const HeaderRight = () => {
  const isIdentityAdmin = useSelector(isIdentityAdminSelector);

  return (
    <Box align="center" justify="end" direction="row" gap="large">
      {isIdentityAdmin && <ContourUserSettings />}
      <HelpLink />
      <AvatorDrop />
    </Box>
  );
};

export default HeaderRight;
