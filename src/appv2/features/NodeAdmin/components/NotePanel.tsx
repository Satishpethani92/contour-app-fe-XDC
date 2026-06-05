import React, { PropsWithChildren } from 'react';
import { Text } from '@contour/ui-templates/components';
import Panel from 'src/appv2/components/Panel';

type NotePanelProps = PropsWithChildren<{
  title: string;
}>;

const NotePanel = ({ title, children }: NotePanelProps) => (
  <Panel containerProps={{ pad: 'large' }}>
    <Text size="medium" weight="bold" margin={{ bottom: 'large' }}>
      {title}
    </Text>
    {children}
  </Panel>
);

export default NotePanel;
