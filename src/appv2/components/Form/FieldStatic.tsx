import React from 'react';
import { Box, Text } from '@contour/ui-templates/components';
import { StaticText } from './inputs';

type FieldStaticPropsType = {
  value?: string;
  label: string;
  valueDefault?: string;
  tracked?: boolean;
};
const FieldStatic = ({
  label,
  value,
  valueDefault,
  tracked
}: FieldStaticPropsType) => {
  return (
    <Box margin={{ bottom: 'large' }}>
      <Text
        color="dark-3"
        size="small"
        weight={600}
        margin={{ bottom: 'xsmall' }}
      >
        {label}
      </Text>
      <StaticText value={value} valueDefault={valueDefault} tracked={tracked} />
    </Box>
  );
};

export default FieldStatic;
