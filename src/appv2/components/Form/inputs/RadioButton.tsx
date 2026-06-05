import React from 'react';
import {
  RadioButton as RB,
  RadioButtonExtendedProps as RBProps
} from '@contour/ui-templates/components';
import { FormFieldChangeEvent } from '../types';

export type RadioButtonProps = RBProps & {
  onChange?: FormFieldChangeEvent;
};

export const RadioButton: React.FC<RadioButtonProps> = ({
  children,
  readOnly,
  disabled,
  onChange,
  ...props
}: RadioButtonProps) => (
  <RB
    onChange={e => {
      onChange?.(e.target.value);
    }}
    disabled={readOnly || disabled}
    {...props}
  >
    {children}
  </RB>
);
