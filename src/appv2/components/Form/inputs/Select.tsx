import React from 'react';
import {
  Select as S,
  SelectProps as SProps
} from '@contour/ui-templates/components';
import { FormFieldChangeEvent } from '../types';

export type SelectProps = SProps & {
  onChange?: FormFieldChangeEvent;
  required?: boolean;
  config?: any;
};

export const Select: React.FC<SelectProps> = ({
  onChange,
  options,
  required,
  placeholder,
  config,
  ...props
}: SelectProps) => {
  const optionProps = {
    options,
    ...(options.length &&
      typeof options[0] === 'object' && {
        labelKey: 'label',
        valueKey: { key: 'value', reduce: true }
      })
  };

  return (
    <S
      plain
      onChange={e => {
        onChange?.(e.value);
      }}
      clear={!required ? { position: 'top', label: 'Clear' } : undefined}
      placeholder={placeholder || 'Please select'}
      {...optionProps}
      {...config}
      {...props}
    />
  );
};
