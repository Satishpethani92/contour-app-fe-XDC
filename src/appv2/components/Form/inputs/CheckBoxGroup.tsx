import React, { ReactNode, useContext, useMemo } from 'react';
import styled from 'styled-components';
import {
  Box,
  CheckBoxGroup as CBG,
  CheckBoxGroupExtendedProps as CBGProps,
  FormContext,
  normalizeColor
} from '@contour/ui-templates/components';
import { FormFieldChangeEvent } from '../types';
import { getOptionLabel, getOptionValue } from '../utils';

// only 1 parameter as of now
export type CBGChildrenParameters = Parameters<
  Exclude<CBGProps['children'], undefined>
>['0'];

export type CheckBoxGroupProps = Omit<CBGProps, 'onChange' | 'children'> & {
  onChange?: FormFieldChangeEvent;
  readOnly?: boolean;
  config?: any;
  tracked?: boolean;
  valueDefault?: CBGProps['value'];
  children?: (
    args: CBGChildrenParameters & {
      tracked?: boolean;
      checkedDefault?: boolean;
    }
  ) => ReactNode;
};

const DiffWrapper = styled(Box)<{ diffIns?: boolean }>`
  ${({ theme, color, diffIns }) => {
    const css = [
      `text-decoration-line: ${diffIns ? 'underline' : 'line-through'};`
    ];
    color && css.push(`color: ${normalizeColor(color, theme)};`);
    return css;
  }};
`;

const useOptionsWithDiffLabels = (
  options: CheckBoxGroupProps['options'],
  {
    name,
    tracked,
    value: valueProp,
    valueDefault
  }: Pick<CheckBoxGroupProps, 'name' | 'tracked' | 'value' | 'valueDefault'>
) => {
  const { useFormInput } = useContext(FormContext);
  const [value]: [typeof valueProp, any] = useFormInput(
    name,
    valueProp,
    undefined
  );
  const valuesMap = useMemo(() => {
    const map: Record<any, { current: any; previous: any }> = {};
    value?.forEach(element => {
      const optVal = getOptionValue(element);
      map[optVal] = { ...map[optVal], current: optVal };
    });
    valueDefault?.forEach(element => {
      const optVal = getOptionValue(element);
      map[optVal] = { ...map[optVal], previous: optVal };
    });
    return map;
  }, [value, valueDefault]);

  return useMemo(
    (): CheckBoxGroupProps['options'] =>
      tracked
        ? options.map(option => {
            let optLabel: ReactNode = getOptionLabel(option);
            const optValue = getOptionValue(option);
            if (
              valuesMap[optValue]?.current !== valuesMap[optValue]?.previous
            ) {
              optLabel = (
                <DiffWrapper
                  color="errorRed"
                  diffIns={!!valuesMap[optValue]?.current}
                >
                  {optLabel}
                </DiffWrapper>
              );
            }
            return {
              label: optLabel,
              value: optValue
            };
          })
        : options,
    [options, tracked, valuesMap]
  );
};

const useChildrenWithTrackDiff = (
  children: CheckBoxGroupProps['children'],
  {
    tracked,
    valueDefault
  }: Pick<CheckBoxGroupProps, 'tracked' | 'valueDefault'>
): CheckBoxGroupProps['children'] =>
  useMemo(() => {
    if (!tracked) return children;
    if (!children) return undefined;
    const valuesDefaultMap = valueDefault?.reduce(
      (map: Record<string, any>, value) => {
        map[getOptionValue(value)] = value;
        return map;
      },
      {}
    );
    return args =>
      children({
        ...args,
        tracked,
        checkedDefault: !!valuesDefaultMap?.[getOptionValue(args.option)]
      });
  }, [children, tracked, valueDefault]);

export const CheckBoxGroup: React.FC<CheckBoxGroupProps> = ({
  config: { children: childrenConfig, ...config } = {},
  disabled,
  readOnly,
  options: optionsProp,
  onChange,
  children: childrenProp,
  ...props
}: CheckBoxGroupProps) => {
  const options = useOptionsWithDiffLabels(optionsProp, props);
  const children = useChildrenWithTrackDiff(
    childrenConfig || childrenProp,
    props
  );
  return (
    <CBG
      options={options}
      onChange={e => {
        onChange?.({ value: e?.value ?? [] });
      }}
      disabled={readOnly || disabled}
      {...config}
      {...props}
    >
      {children}
    </CBG>
  );
};
