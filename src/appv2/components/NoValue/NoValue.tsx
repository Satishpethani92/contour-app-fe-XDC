import React from 'react';
import { Text, TextProps } from '@contour/ui-templates/components';

const NoValue = ({
  placeholder,
  ...restProps
}: TextProps & {
  placeholder?: string;
}) => (
  <Text color="steelGrey" {...restProps}>
    {placeholder || '--'}
  </Text>
);

export default NoValue;
