import React from 'react';
import styled from 'styled-components';
import { Box, BoxExtendedProps } from '@contour/ui-templates/components';

const StyledImg = styled.img`
  width: 100%;
`;

type QRProps = BoxExtendedProps & {
  src?: string;
  alt?: string;
};

const QR = ({ alt, src, ...props }: QRProps) => (
  <Box border round="xsmall" {...props}>
    <StyledImg alt={alt} src={src} />
  </Box>
);
QR.defaultProps = {
  alt: undefined,
  src: undefined
};

export default QR;
