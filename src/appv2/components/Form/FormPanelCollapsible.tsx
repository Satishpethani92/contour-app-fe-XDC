import React, { useState } from 'react';
import {
  Box,
  Button,
  Text,
  Collapsible,
  CollapsibleProps
} from '@contour/ui-templates/components';

type FormPanelCollapsibleProps = CollapsibleProps & {
  label: string;
  altLabel?: string;
  children: React.ReactNode;
};

const FormPanelCollapsible = ({
  children,
  label,
  altLabel,
  ...rest
}: FormPanelCollapsibleProps) => {
  const [collapse, setCollapse] = useState(false);

  return (
    <Box flex={false}>
      <Button plain onClick={() => setCollapse(!collapse)}>
        <Text color="brand" weight="bold">
          {collapse && altLabel ? altLabel : label}
        </Text>
      </Button>
      <Collapsible open={collapse} {...rest}>
        <Box margin={{ top: 'large' }}>{children}</Box>
      </Collapsible>
    </Box>
  );
};

FormPanelCollapsible.defaultProps = {
  altLabel: ''
};

export default FormPanelCollapsible;
