import React from 'react';
import {
  Button,
  ButtonExtendedProps,
  Text
} from '@contour/ui-templates/components';

type PanelButtonProps = ButtonExtendedProps;

export const PanelButton = ({ label, ...props }: PanelButtonProps) => (
  <Button plain hoverIndicator {...props}>
    <Text weight="bold" color="brand">
      {label}
    </Text>
  </Button>
);

export default PanelButton;
