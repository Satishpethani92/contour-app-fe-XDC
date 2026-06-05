import React from 'react';
import { PropsWithChildren, useMemo } from 'react';
import { Box, BoxExtendedProps } from '@contour/ui-templates/components';

export type FieldNestedBoxProps = PropsWithChildren<BoxExtendedProps> & {
  plain?: boolean;
};

export default ({ plain, ...props }: FieldNestedBoxProps) => {
  const defaultProps = useMemo<BoxExtendedProps | undefined>(
    () =>
      plain
        ? undefined
        : {
            border: 'left',
            // padding right to fix box-shadow overlap.
            pad: { left: 'small', right: '3px' },
            margin: { left: 'large' }
          },
    [plain]
  );

  return <Box {...defaultProps} {...props} />;
};
