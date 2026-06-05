import React from 'react';
import Panel, { PanelProps } from './Panel';

// TODO: title should be mandatory.
type PanelWithTitleProps = PanelProps;

export const PanelWithTitle = ({
  children,
  title,
  ...props
}: PanelWithTitleProps) => (
  <Panel
    title={title}
    containerProps={{ background: 'transparent', margin: { top: 'large' } }}
    contentProps={{ background: 'white' }}
    {...props}
  >
    {children}
  </Panel>
);

export default PanelWithTitle;
