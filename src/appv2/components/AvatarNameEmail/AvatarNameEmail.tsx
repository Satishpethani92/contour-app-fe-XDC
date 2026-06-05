import React from 'react';
import { Avatar, Box, PadType, Text } from '@contour/ui-templates/components';
import AnchorLink from 'src/appv2/components/AnchorLink';

type AvatarNameEmailProps = {
  name: string;
  email?: string;
  to?: string;
  pad?: PadType;
};

const AvatarNameEmail = ({ to, name, email, pad }: AvatarNameEmailProps) => (
  <Box align="center" direction="row" gap="small" pad={pad}>
    <Avatar>{name}</Avatar>
    <Box>
      {to ? (
        <AnchorLink to={to} underline>
          {name}
        </AnchorLink>
      ) : (
        <Text>{name}</Text>
      )}
      <Text>{email}</Text>
    </Box>
  </Box>
);

AvatarNameEmail.defaultProps = {
  to: undefined,
  pad: 'none'
};

export default AvatarNameEmail;
