import React from 'react';
import { PropsWithChildren, useMemo } from 'react';
import { FormField, FormFieldProps } from '@contour/ui-templates/components';
import { StaticText } from './inputs';

type FieldTextProps = PropsWithChildren<
  Pick<FormFieldProps, 'contentProps'> & {
    label: string;
    value?: any;
  }
>;

/** @todo rename to `FieldContainer`, provides `FormField` styles without form context. */
const FieldText = ({
  children,
  label,
  value,
  contentProps: contentPropsProp
}: FieldTextProps) => {
  const contentProps = useMemo(
    () => ({ ...contentPropsProp, focusIndicator: false, border: false }),
    [contentPropsProp]
  );

  return (
    <FormField
      label={label}
      margin={{ bottom: 'large' }}
      contentProps={contentProps}
    >
      {children ?? <StaticText value={value} />}
    </FormField>
  );
};

export default FieldText;
