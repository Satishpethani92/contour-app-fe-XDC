import React from 'react';
import { PropsWithChildren } from 'react';
import { Box, BoxProps } from '@contour/ui-templates/components';
import { FormFieldMetadata } from '../types';
import TextWithDiff from '../../TextWithDiff';
import { useFormFieldDiff, useFormFieldDiffChanges } from './hooks';

export type FieldDiffIndicatorAndAlertProps = PropsWithChildren<{
  field: Pick<FormFieldMetadata, 'options' | 'name' | 'label' | 'type'>;
  box?: BoxProps;
  alertBox?: BoxProps;
  readonly?: boolean;
  hide?: boolean;
}>;

const FieldDiffIndicatorAndAlert = ({
  children,
  field,
  box: boxProps,
  alertBox,
  readonly,
  hide
}: FieldDiffIndicatorAndAlertProps) => {
  const showDiff = useFormFieldDiff(field);
  const valueChanges = useFormFieldDiffChanges({
    ...field,
    suppress: !showDiff
  });

  const alertHidden = !showDiff || hide || readonly || !valueChanges?.length;

  return (
    <Box {...boxProps}>
      {children}
      {!alertHidden && (
        <Box
          align="start"
          background="lightAmber"
          direction="row"
          pad={{ vertical: 'xsmall', horizontal: 'small' }}
          round="xsmall"
          {...alertBox}
        >
          <Box flex width="max-content">
            {valueChanges?.map((changes: any, i) => (
              <TextWithDiff {...changes} key={i} />
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default FieldDiffIndicatorAndAlert;
