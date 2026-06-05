/* eslint-disable react/prop-types */
import React, { forwardRef } from 'react';
import { Box, Text, TextInputProps } from '@contour/ui-templates/components';
import { TextInput } from './TextInput';
import PasswordInput from './PasswordInput';
import ErrorDecoration, { ErrorFill } from './ErrorDecoration';

export type FieldProps = TextInputProps & {
  hint?: string;
  error?: boolean;
  errorIcon?: 'label' | 'decoration' | 'both';
  errorMessage?: string | null;
  errorMessageTestId?: string;
  label: string;
  type?: string;
};

export const Field = forwardRef<HTMLInputElement, FieldProps>(
  (
    {
      disabled,
      error,
      errorIcon = 'decoration',
      errorMessage,
      errorMessageTestId,
      hint,
      placeholder,
      label,
      type,
      ...rest
    }: FieldProps,
    ref
  ) => {
    return (
      <Box gap="xsmall">
        <Box justify="between" direction="row">
          <Text color="dark-3" size="xsmall" weight="bold">
            {label}
          </Text>
          {errorMessage && /(both|label)/.test(errorIcon) && (
            <ErrorFill color="status-error" />
          )}
        </Box>
        <Box>
          {type !== 'password' ? (
            <TextInput
              focusIndicator
              hasError={error || !!errorMessage}
              placeholder={hint || placeholder}
              ref={ref as any}
              type={type}
              {...rest}
            />
          ) : (
            <PasswordInput
              focusIndicator
              hasError={error || !!errorMessage}
              placeholder={hint || placeholder}
              ref={ref as any}
              {...rest}
            />
          )}
          {errorMessage && (
            <ErrorDecoration
              data-testid={errorMessageTestId}
              hideIcon={!/(both|decoration)/.test(errorIcon)}
              message={errorMessage}
            />
          )}
        </Box>
      </Box>
    );
  }
);

export default Field;
