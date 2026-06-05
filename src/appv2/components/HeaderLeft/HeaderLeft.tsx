import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { OneHeading } from '@contour/ui-templates';
import { useSelector } from 'react-redux';
import { currentIdentityDisplayNameSelector } from 'src/appv2/modules/identity';
import Logo from 'src/appv2/components/Logo';

const HeaderLeft = () => {
  const currentIdentityDisplayname = useSelector(
    currentIdentityDisplayNameSelector
  );
  return (
    <Box direction="row" gap="medium">
      <Logo />
      <OneHeading level={3} alignSelf="center">
        {currentIdentityDisplayname}
      </OneHeading>
    </Box>
  );
};
export default HeaderLeft;
