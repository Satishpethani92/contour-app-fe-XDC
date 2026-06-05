import React from 'react';
import {
  Anchor,
  Box,
  BoxExtendedProps,
  Text
} from '@contour/ui-templates/components';
import { Close, DraftFill } from '@contour/ui-templates/icons';

type AttachmentCardProps = {
  fileName: string;
  onFileNameClick?: () => void;
  size?: string;
  onRemove?: () => void;
  showFileIcon?: boolean;
  error?: string;
  disabled?: boolean;
  cardBoxProps?: BoxExtendedProps;
};
const AttachmentCard = ({
  fileName,
  onFileNameClick,
  onRemove,
  size,
  showFileIcon,
  error,
  disabled,
  cardBoxProps
}: AttachmentCardProps) => {
  return (
    <Box flex={{ grow: 0 }} direction="column" {...cardBoxProps}>
      <Box
        pad={{
          horizontal: 'small',
          vertical: 'xsmall'
        }}
        width="312px"
        border={{
          color: error ? 'errorRed' : 'graniteGrey',
          size: 'small'
        }}
        direction="row"
        justify="between"
        align="center"
        background="white"
      >
        <Box flex direction="row">
          {showFileIcon && (
            <Box margin={{ right: 'xsmall' }}>
              <DraftFill color="graniteGrey" />
            </Box>
          )}

          <Box flex direction="column">
            <Anchor
              underline
              onClick={onFileNameClick}
              style={{ wordBreak: 'break-all' }}
              disabled={disabled}
            >
              {fileName}
            </Anchor>
            {size && (
              <Text size="small" color="steelGrey">
                {size}
              </Text>
            )}
          </Box>
          {onRemove && !disabled && (
            <Box alignSelf="center">
              <Close onClick={onRemove} />
            </Box>
          )}
        </Box>
      </Box>
      {error && (
        <Text
          color="errorRed"
          size="small"
          margin={{
            top: 'xsmall'
          }}
        >
          {error}
        </Text>
      )}
    </Box>
  );
};

export default AttachmentCard;
