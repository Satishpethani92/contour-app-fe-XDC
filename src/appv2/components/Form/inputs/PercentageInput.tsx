import React, { useMemo } from 'react';
import {
  Box,
  MaskedInput as MI,
  MaskedInputExtendedProps as MIProps,
  Text
} from '@contour/ui-templates/components';
import { FormFieldChangeEvent } from '../types';
import { StaticText } from './StaticText';

export type PercentageInputProps = MIProps & {
  onChange?: FormFieldChangeEvent;
  config?: any;
};

export const PercentageInput: React.FC<PercentageInputProps> = ({
  onChange,
  readOnly,
  config,
  ...props
}: PercentageInputProps) => {
  const { icons: iconsProp, ...configProps } = config;

  const icons = useMemo(
    () => ({ ...iconsProp, right: <Text>%</Text> }),
    [iconsProp]
  );

  return readOnly ? (
    <Box direction="row" gap="xxsmall">
      {icons?.left}
      <StaticText {...(props as any)} />
      {icons?.right}
    </Box>
  ) : (
    <MI
      plain
      onChange={onChange}
      {...configProps}
      {...props}
      icons={icons}
      type="number"
      step=".01"
      mask={[
        {
          regexp: /^\d{0,2}$/,
          placeholder: '0'
        },
        { fixed: '.' },
        {
          regexp: /^\d{0,2}$/,
          placeholder: '00'
        }
      ]}
    />
  );
};
