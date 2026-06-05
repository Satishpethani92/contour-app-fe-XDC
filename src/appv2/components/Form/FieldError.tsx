import React from 'react';
import { Box, Text } from '@contour/ui-templates/components';
import { ErrorFill } from '@contour/ui-templates/icons';
import { ReactNode } from 'react';

export type FieldErrorProps = {
  message: string | ReactNode;
};

export default ({ message }: FieldErrorProps) => (
  <Box direction="row" align="center" gap="xsmall">
    <ErrorFill color="errorRed" />
    {typeof message === 'string' ? (
      <Text color="errorRed" size="small">
        {message}
      </Text>
    ) : (
      message
    )}
  </Box>
);
