/* eslint-disable @typescript-eslint/ban-ts-comment */
import React from 'react';
import { PropsWithChildren, useCallback, useContext, useMemo } from 'react';
import {
  Text,
  TextExtendedProps,
  FormContext
} from '@contour/ui-templates/components';
import NoValue from 'src/appv2/components/NoValue';
import TextWithDiff from 'src/appv2/components/TextWithDiff';
import { FormFieldOption } from '../types';
import { getLabelByValue } from '../utils';

export type StaticTextProps<T> = {
  name?: string;
  textProps?: TextExtendedProps;
  value?: T;
  valueDefault?: T;
  tracked?: boolean;
  noValuePlaceholder?: string;
  format?: (value: T) => any;
  /** @deprecated use `format` */
  mask?: boolean;
  /** @deprecated use `format` */
  options?: FormFieldOption[];
};

const ValueText = ({
  children,
  style,
  ...props
}: PropsWithChildren<TextExtendedProps>) => (
  <Text
    {...props}
    wordBreak="break-word"
    style={{ ...style, whiteSpace: 'pre-wrap' }}
  >
    {children}
  </Text>
);

export const StaticText = <T,>({
  name,
  value: valueProp,
  valueDefault,
  tracked,
  textProps,
  mask,
  options,
  noValuePlaceholder,
  format
}: StaticTextProps<T>) => {
  const { useFormInput } = useContext(FormContext);
  const [value] = useFormInput(name, valueProp, undefined);

  const getText = useCallback(
    (valueArgs: T) => {
      return (
        format?.(valueArgs) ??
        (mask
          ? Array(10).fill('\u2022').join('')
          : // Sometimes need to match back to option label (eg. Select FormField is read-only)
            getLabelByValue(valueArgs as any, options))
      );
    },
    [format, mask, options]
  );

  const getValue = useCallback((_value: any) => {
    if (_value === undefined || _value === null) {
      return undefined;
    }

    if (typeof _value === 'string' && _value.trim().length === 0) {
      return undefined;
    }

    return Array.isArray(_value) ? _value : [_value];
  }, []);

  const Value = useMemo(() => {
    const oldValues = getValue(valueDefault);
    let newValues = getValue(value);

    if (!tracked && !newValues) {
      return undefined;
    }

    if (tracked && !newValues && !oldValues) {
      return undefined;
    }

    // Padded newValues length to be same as oldValues.
    if (tracked && oldValues) {
      newValues = newValues ?? [];
      oldValues.forEach((_, i) => {
        // @ts-ignore nullish coelescing should filter undefined
        if (newValues[i] === undefined) {
          // @ts-ignore nullish coelescing should filter undefined
          newValues[i] = undefined;
        }
      });
    }

    return (
      <>
        {newValues?.map((newValue, index) => {
          const oldValue = oldValues?.[index];
          const text = newValue && getText(newValue);
          const textDefault =
            tracked && oldValue !== undefined ? getText(oldValue) : undefined;
          return tracked ? (
            <TextWithDiff
              key={index}
              source={textDefault}
              target={text}
              margin={index > 0 ? { top: 'xsmall' } : undefined}
              {...textProps}
            />
          ) : (
            <ValueText
              key={index}
              margin={index > 0 ? { top: 'xsmall' } : undefined}
              {...textProps}
            >
              {text}
            </ValueText>
          );
        })}
      </>
    );
  }, [getText, getValue, textProps, tracked, value, valueDefault]);

  return Value || <NoValue placeholder={noValuePlaceholder} {...textProps} />;
};
