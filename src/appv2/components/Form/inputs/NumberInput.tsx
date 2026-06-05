import React, { useContext, useMemo } from 'react';
import { NumericFormat } from 'react-number-format';
import { FormContext } from '@contour/ui-templates/components';
import { TextInput, TextInputProps } from './TextInput';
import { StaticText } from './StaticText';

export type NumberInputProps = Omit<TextInputProps, 'onChange'> & {
  onChange?: (value: number | undefined) => void;
};

export const NumberInput: React.FC<NumberInputProps> = ({
  name,
  defaultValue,
  value: valueProp,
  readOnly,
  placeholder,
  maxLength,
  config,
  onChange,
  ...props
}: NumberInputProps) => {
  const formContext = useContext(FormContext);
  const [value, setValue] = formContext.useFormInput(
    name,
    valueProp,
    defaultValue
  );

  const [min, max] = useMemo(
    () => [Number(config?.min), Number(config?.max)],
    [config]
  );

  const allowNegative = useMemo(
    () => (!isNaN(min) && min < 0) || (!isNaN(max) && max < 0),
    [min, max]
  );

  return readOnly ? (
    <StaticText value={value} {...props} />
  ) : (
    <NumericFormat
      value={value}
      allowLeadingZeros={false}
      allowNegative={allowNegative}
      isAllowed={({ floatValue }) => {
        if (floatValue === undefined) return true;
        if (!isNaN(min) && floatValue < min) {
          return false;
        }
        if (!isNaN(max) && floatValue > max) {
          return false;
        }
        return true;
      }}
      onValueChange={({ floatValue }) => {
        setValue(floatValue);
        onChange?.(floatValue);
      }}
      customInput={TextInput}
      /* TextInput props */
      focusIndicator={false}
      propagate
      placeholder={placeholder}
      maxLength={maxLength}
      {...config}
    />
  );
};
