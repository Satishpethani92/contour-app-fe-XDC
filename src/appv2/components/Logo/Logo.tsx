import { Box } from '@contour/ui-templates/components';
import React from 'react';
import { useSelector } from 'react-redux';
import { appCustomizationSelector } from 'src/appv2/modules/app';

const Logo = () => {
  const { logo } = useSelector(appCustomizationSelector) || {};
  return (
    <Box
      width={{ max: 'xsmall' }}
      height={{ max: 'full' }}
      pad={{ vertical: 'small' }}
    >
      <img src={logo} alt="Contour Logo" />
    </Box>
  );
};

export default Logo;
