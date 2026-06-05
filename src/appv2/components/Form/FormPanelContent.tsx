import React, { useMemo } from 'react';
import {
  Alert,
  AlertProps,
  Box,
  BoxProps
} from '@contour/ui-templates/components';
import { useFieldState } from './hooks';

const WIDTH_PERCENTAGE = 100;
const GAP_WIDTH = 32;

type SeparatorProps = Pick<BoxProps, 'border' | 'pad' | 'margin'> | null;

type FormPanelContentProps = Pick<BoxProps, 'pad'> & {
  children: React.ReactNode;
  separator?: boolean;
  alerts?: AlertProps | AlertProps[];
};

const isFragment = (child: React.ReactNode) =>
  child &&
  typeof child === 'object' &&
  'type' in child &&
  child.type === React.Fragment;

const isAllowedNode = (child: React.ReactNode) =>
  !isFragment(child) ||
  (child &&
    typeof child === 'object' &&
    'props' in child &&
    child.props.children);

const FormPanelContent = ({
  children,
  separator,
  alerts,
  ...boxProps
}: FormPanelContentProps) => {
  const { readOnly } = useFieldState();

  const total = useMemo(() => {
    let count = 0;
    if (readOnly) {
      React.Children.forEach(children, child => {
        if (isAllowedNode(child)) {
          count++;
        }
      });
    } else {
      count = React.Children.count(children);
    }
    return count;
  }, [children, readOnly]);

  const separatorProps: SeparatorProps = separator
    ? {
        border: 'bottom',
        margin: { bottom: 'large' }
      }
    : null;

  const renderAlerts = useMemo(() => {
    if (Array.isArray(alerts)) {
      if (alerts && alerts.length > 0) {
        return alerts.map((alert, index) => {
          return (
            <Alert
              key={index}
              {...alert}
              margin={index === alerts.length - 1 ? { bottom: 'large' } : {}}
            />
          );
        });
      }
    } else if (alerts)
      return <Alert {...alerts} margin={{ bottom: 'large' }} />;
  }, [alerts]);

  return (
    <>
      {renderAlerts || null}
      <Box
        direction="row"
        gap="large"
        justify="between"
        {...separatorProps}
        {...boxProps}
      >
        {React.Children.map(children, child => {
          if (readOnly && !isAllowedNode(child)) {
            return;
          }
          const width = WIDTH_PERCENTAGE / total;
          const gapWidth = ((total - 1) * GAP_WIDTH) / total;
          return (
            child && (
              <Box flex={false} width={`calc(${width}% - ${gapWidth}px)`}>
                {child}
              </Box>
            )
          );
        })}
      </Box>
    </>
  );
};

FormPanelContent.defaultProps = {
  separator: false
};

export default FormPanelContent;
