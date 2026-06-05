import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { PropsWithChildren } from 'react';

export const MessageTemplateBox = ({
  readOnly,
  children
}: PropsWithChildren<{ readOnly?: boolean }>) => {
  return (
    <Box
      flex
      direction={readOnly ? 'column' : 'row'}
      gap={readOnly ? 'none' : 'medium'}
    >
      {children}
    </Box>
  );
};
