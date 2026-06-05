/* eslint-disable react/no-children-prop */
import React, { useContext, useMemo } from 'react';
import {
  Box,
  BoxProps,
  DirectionType,
  FormContext,
  RadioButtonGroup as RBG,
  RadioButtonGroupExtendedProps as RBGProps
} from '@contour/ui-templates/components';
import { FormFieldChangeEvent } from '../types';
import { StaticText } from './StaticText';
import { getLabelByValue, getOptionByValue } from '../utils';
import { ThemeContext } from 'styled-components';

export type RadioButtonGroupProps = RBGProps & {
  readOnly?: boolean;
  onChange?: FormFieldChangeEvent;
  config?: any;
  valueDefault?: string;
  tracked?: boolean;
};

/** @todo might want to refactor the theme and styling since reverting to column as default */
const style: { [key in DirectionType]?: BoxProps } = {
  column: {
    background: 'none',
    border: false,
    direction: 'column',
    gap: 'small',
    pad: 'none'
  },
  row: {
    /** @todo FFE-155 'between' not working when in array */
    border: [{ side: 'all' }, { side: 'between' }]
  }
};

const RadioButtonGroupStatic = ({
  name,
  value,
  options,
  valueDefault,
  children,
  ...props
}: RadioButtonGroupProps) => {
  const { formField: formFieldTheme } = useContext(ThemeContext);

  const label = useMemo(
    () => (
      <StaticText
        name={name}
        value={value}
        valueDefault={valueDefault}
        format={val => getLabelByValue(val, options)}
        textProps={children ? formFieldTheme?.label : undefined}
        {...props}
      />
    ),
    [children, formFieldTheme?.label, name, options, props, value, valueDefault]
  );

  const option = useMemo(
    () => (value ? getOptionByValue(value, options) : undefined),
    [options, value]
  );

  const defaultOption = useMemo(
    () =>
      props.tracked && valueDefault && value !== valueDefault
        ? getOptionByValue(valueDefault, options)
        : undefined,
    [options, valueDefault, value, props.tracked]
  );

  return (
    <>
      {label}
      {[option, defaultOption].map((opt, index) =>
        opt && children ? (
          <Box
            key={index}
            margin={{ bottom: index === 0 ? '20px' : undefined }}
          >
            {children(opt, {
              checked: true,
              disabled: (typeof opt === 'object' && opt?.disabled) ?? false
            })}
          </Box>
        ) : null
      )}
    </>
  );
};

export const RadioButtonGroup: React.FC<RadioButtonGroupProps> = ({
  config,
  direction: directionProp = 'column',
  disabled,
  readOnly,
  onChange,
  name,
  value: valueProp,
  ...props
}: RadioButtonGroupProps) => {
  const formContext = useContext(FormContext);
  const [value] = formContext.useFormInput(name, valueProp, undefined);

  const direction = useMemo(
    () => (config?.direction || directionProp) as DirectionType,
    [config, directionProp]
  );

  return readOnly ? (
    <RadioButtonGroupStatic
      name={name}
      value={value}
      children={props.children}
      {...props}
    />
  ) : (
    <RBG
      name={name}
      value={value}
      direction={direction}
      disabled={readOnly || disabled}
      onChange={e => {
        onChange?.(e.target.value);
      }}
      {...style[direction]}
      {...props}
    />
  );
};
