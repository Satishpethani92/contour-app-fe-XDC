import React from 'react';
import {
  TextInput as TI,
  TextInputProps as TIProps
} from '@contour/ui-templates/components';
import { FormFieldChangeEvent } from '../types';

export type TextInputProps = TIProps & {
  propagate?: boolean;
  onChange?: FormFieldChangeEvent;
  config?: any;
};

export const TextInput: React.FC<TextInputProps> = ({
  propagate,
  onChange,
  config,
  ...props
}: TextInputProps) => (
  <TI
    plain
    onChange={e => {
      onChange?.(propagate ? e : e.target.value);
    }}
    {...config}
    {...props}
  />
);
