import React, { useContext, useMemo } from 'react';
import styled from 'styled-components';
import {
  Box,
  CheckBox as CB,
  CheckBoxExtendedProps as CBProps,
  FormContext,
  normalizeColor
} from '@contour/ui-templates/components';
import { FormFieldChangeEvent } from '../types';

export type CheckBoxProps = CBProps & {
  tracked?: boolean;
  valueDefault?: boolean;
  onChange?: FormFieldChangeEvent;
};

const DiffWrapper = styled(Box)<{
  diffIns?: boolean;
}>`
  ${({ color, diffIns, theme }) => {
    const css = [
      `text-decoration-line: ${diffIns ? 'underline' : 'line-through'};`
    ];
    color && css.push(`color: ${normalizeColor(color, theme)}`);
    return css;
  }}
`;

const useDiffDecoratedLabel = (
  label: CheckBoxProps['label'],
  {
    name,
    tracked,
    value: valueProp,
    valueDefault
  }: Pick<CheckBoxProps, 'name' | 'tracked' | 'value' | 'valueDefault'>
) => {
  const { useFormInput } = useContext(FormContext);
  const [value] = useFormInput(name, valueProp, undefined);
  return useMemo(() => {
    const diff = tracked && valueDefault !== value;
    // Do not show diff if the change is from undefined or null to false
    const isUndefinedToFalse = !valueDefault && value === false;
    if (!diff || isUndefinedToFalse) return label;
    return (
      <DiffWrapper color="errorRed" diffIns={value}>
        {label}
      </DiffWrapper>
    );
  }, [label, tracked, valueDefault, value]);
};

export const CheckBox: React.FC<CheckBoxProps> = ({
  disabled,
  readOnly,
  label: labelProp,
  onChange,
  ...props
}: CheckBoxProps) => {
  const label = useDiffDecoratedLabel(labelProp, props);
  return (
    <CB
      label={label}
      onChange={e => {
        onChange?.(e.target.checked);
      }}
      disabled={readOnly || disabled}
      {...props}
    />
  );
};
