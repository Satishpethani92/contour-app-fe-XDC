import React from 'react';
import {
  TextArea as TA,
  TextAreaExtendedProps as TAProps
} from '@contour/ui-templates/components';
import { FormFieldChangeEvent } from '../types';
import { StaticText } from './StaticText';

export type TextAreaProps = TAProps & {
  onChange?: FormFieldChangeEvent;
  config?: any;
};

export const TextArea: React.FC<TextAreaProps> = ({
  onChange,
  value: valueProp,
  readOnly,
  config,
  ...props
}: TextAreaProps) => {
  return readOnly ? (
    <StaticText
      value={valueProp}
      textProps={{
        style: config?.style
      }}
      {...props}
    />
  ) : (
    <TA
      plain
      resize="auto"
      value={valueProp}
      onChange={e => {
        onChange?.(e.target.value);
      }}
      {...config}
      {...props}
    />
  );
};
