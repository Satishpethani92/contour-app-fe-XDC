import React, { useMemo } from 'react';
import AttachmentCard from './AttachmentCard';
import { Alert, AlertType, Box, Text } from '@contour/ui-templates/components';
import { formatFileSize } from 'src/appv2/utils/file';
import { useAppI18nContext } from 'src/appv2/i18n';
import { colors } from 'src/app/ui/components/Variables';
import { AttachmentUI, FileSizeError } from '../../../hooks/useAttachment';

type AttachmentsProps = {
  attachments: AttachmentUI[];
  onRemove: (file: AttachmentUI) => void;
  fileSizeError: FileSizeError;
};

const Attachments = ({
  attachments,
  onRemove,
  fileSizeError
}: AttachmentsProps) => {
  const t = useAppI18nContext();
  const renderAttachments = useMemo(
    () =>
      attachments.map((item: AttachmentUI) => (
        <AttachmentCard
          key={item.name}
          fileName={item.name}
          size={formatFileSize(item.file?.size ?? item.size ?? 0)}
          error={item.error}
          onRemove={() => onRemove(item)}
          showFileIcon
          cardBoxProps={{
            margin: { bottom: 'small' }
          }}
        />
      )),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [attachments]
  );
  return (
    <Box
      pad={{
        horizontal: 'large'
      }}
    >
      {attachments.length > 0 && (
        <Text
          color={colors.ironGray}
          margin={{
            top: 'large'
          }}
        >
          {t('attachments', {
            total: attachments.length
          })}
        </Text>
      )}
      {fileSizeError.value && (
        <Alert
          type={AlertType.Warning}
          message={fileSizeError.error}
          margin={{ top: attachments.length === 0 ? 'large' : 'small' }}
        />
      )}

      {attachments.length > 0 && (
        <Box
          direction="row"
          gap="small"
          border="bottom"
          pad={{
            top: 'small',
            bottom: 'small'
          }}
          wrap
        >
          {renderAttachments}
        </Box>
      )}
    </Box>
  );
};

export default Attachments;
