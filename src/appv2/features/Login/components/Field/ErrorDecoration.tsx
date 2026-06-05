import React from 'react';
import { Box, BoxExtendedProps, Text } from '@contour/ui-templates/components';
import { ErrorFill } from '@contour/ui-templates/icons';

export { ErrorFill };

export type ErrorDecorationProps = BoxExtendedProps & {
  hideIcon: boolean;
  message: string;
};

export default ({
  hideIcon = false,
  message,
  ...props
}: ErrorDecorationProps) => (
  <Box direction="row" gap="xsmall" margin={{ top: 'xsmall' }} {...props}>
    {!hideIcon && <ErrorFill color="status-error" />}
    <Text color="status-error" data-testid="field-error" size="small">
      {message}
    </Text>
  </Box>
);
