import React from 'react';
import { Box, Text, Button } from '@contour/ui-templates/components';
import { useAppI18nContext } from './i18n';

type ApproverPanelProps = {
  title: string;
  disabled?: boolean;
  onApprove?: () => void;
  onReject?: () => void;
};

// DEVNOTE: Needs some work to migrate to NodeAdmin components as this is a common component
const ApproverPanel = ({
  title,
  disabled,
  onApprove,
  onReject
}: ApproverPanelProps) => {
  const mt = useAppI18nContext();

  return (
    <Box pad="large" background="iceBlue">
      <Text size="xlarge" weight="normal" margin={{ bottom: 'medium' }}>
        {title}
      </Text>

      <Box direction="row" gap="small">
        <Button
          disabled={disabled}
          onClick={() => onApprove?.()}
          size="small"
          primary
          label={mt('action.approve')}
        />
        <Button
          disabled={disabled}
          onClick={() => onReject?.()}
          size="small"
          label={mt('action.reject')}
        />
      </Box>
    </Box>
  );
};

ApproverPanel.defaultProps = {
  onApprove: undefined,
  onReject: undefined,
  disabled: false
};

export default ApproverPanel;
