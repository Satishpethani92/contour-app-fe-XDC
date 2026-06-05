import React, { useMemo } from 'react';
import { OneHeading } from '@contour/ui-templates';
import {
  Box,
  BoxProps,
  Text,
  useAlert,
  UseAlertOptions
} from '@contour/ui-templates/components';
import StyledPanel from './StyledPanel';

type PanelChildren = {
  left?: React.ReactNode;
  right?: React.ReactNode;
};

export type PanelProps = {
  id?: string;
  title?: string;
  titleRight?: React.ReactNode;
  description?: string;
  message?:
    | UseAlertOptions
    | { options: UseAlertOptions; position?: 'top' | 'between' };
  children: React.ReactNode | PanelChildren;
  containerProps?: BoxProps;
  titleProps?: BoxProps;
  contentProps?: BoxProps;
  divider?: boolean;
};

const Panel = ({
  id,
  title,
  titleRight,
  description,
  children,
  message,
  divider,
  titleProps,
  contentProps,
  containerProps
}: PanelProps) => {
  const [alertOptions, alertPosition] = useMemo(
    () =>
      message && typeof message !== 'string' && 'options' in message
        ? [message.options, message.position]
        : [message, 'between'],
    [message]
  );

  const Alert = useAlert(alertOptions);
  const { left, right } = children as PanelChildren;

  return (
    <StyledPanel
      id={id}
      pad="none"
      background="white"
      gap="small"
      round="xxsmall"
      margin={{ bottom: 'large' }}
      {...(divider && { pad: { top: 'large' }, border: 'top' })}
      {...containerProps}
    >
      {alertPosition === 'top' && Alert}
      {(title || titleRight || description) && (
        <Box {...titleProps}>
          <Box
            direction="row"
            justify={title ? 'between' : 'end'}
            align="center"
            gap="medium"
            wrap
          >
            {title && <OneHeading level="3">{title}</OneHeading>}
            {titleRight}
          </Box>
          {description && <Text margin={{ top: 'small' }}>{description}</Text>}
        </Box>
      )}
      {alertPosition === 'between' && Alert}
      {left || right ? (
        <Box
          direction="row"
          justify="between"
          align="center"
          gap="medium"
          wrap
          {...contentProps}
        >
          {left}
          {right}
        </Box>
      ) : (
        <Box {...contentProps}>{children as React.ReactNode}</Box>
      )}
    </StyledPanel>
  );
};

export default Panel;
