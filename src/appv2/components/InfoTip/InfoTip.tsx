import React from 'react';
import { Button, Text } from '@contour/ui-templates/components';
import { Info } from '@contour/ui-templates/icons';
import { OneTip } from '@contour/ui-templates/one';

export type InfoTipProps = {
  message: string;
};

export const InfoTip = ({ message }: InfoTipProps) => (
  <OneTip
    content={<Text size="xxsmall">{message}</Text>}
    dropProps={{
      align: { left: 'right' }
    }}
  >
    <Button plain icon={<Info color="dark-4" />} />
  </OneTip>
);
