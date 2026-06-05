import React from 'react';
import {
  DateInput as DI,
  DateInputExtendedProps as DIProps
} from '@contour/ui-templates/components';
import {
  DateTimeFormat,
  formatDateTime,
  toIsoString
} from 'src/appv2/utils/moment';
import { FormFieldChangeEvent } from '../types';
import { StaticText } from './StaticText';

export type DateInputProps = Omit<DIProps, 'value'> & {
  value?: Pick<DIProps, 'value'> & number;
  onChange?: FormFieldChangeEvent;
  config?: any;
};

export const DateInput: React.FC<DateInputProps> = ({
  value: valueProp,
  onChange,
  readOnly,
  config,
  ...rest
}: DateInputProps) =>
  readOnly ? (
    <StaticText
      value={valueProp}
      {...rest}
      format={value => formatDateTime(value, DateTimeFormat.ShortDate)}
    />
  ) : (
    <DI
      value={valueProp && toIsoString(valueProp)}
      onChange={(e: any) => {
        onChange?.(e.value || e.target?.value);
      }}
      format={DateTimeFormat.ShortDate}
      inputProps={{ plain: true }}
      dropProps={{ stretch: false, align: { top: 'bottom', right: 'right' } }}
      {...config}
      {...rest}
    />
  );
