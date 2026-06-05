import React from 'react';
import { CheckBox, Text } from '@contour/ui-templates/components';

type AuditLogEventsOptionMultipleProps = {
  option: string;
  isChecked: boolean;
};

const AuditLogEventsOptionMultiple = ({
  option,
  isChecked
}: AuditLogEventsOptionMultipleProps) => {
  return (
    <CheckBox
      tabIndex={-1}
      checked={isChecked}
      label={<Text size="medium">{option}</Text>}
    />
  );
};

export default AuditLogEventsOptionMultiple;
