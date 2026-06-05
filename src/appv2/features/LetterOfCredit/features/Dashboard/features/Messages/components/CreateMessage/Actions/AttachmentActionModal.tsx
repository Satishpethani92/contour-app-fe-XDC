import React, { useCallback, useRef } from 'react';
import { OneHeading, OneModal, OneModalElement } from '@contour/ui-templates';
import { Box, Text, toast } from '@contour/ui-templates/components';
import FileButton from 'src/appv2/components/FileButton';
import { AttachFile } from '@contour/ui-templates/icons';
import { MimeType } from 'src/appv2/utils/file';
import { useAppI18nContext } from '../../../i18n';
import { Nullable } from 'src/types';

type AttachmentActionModalProps = {
  canAttach: boolean;
  onAttach: (files: File[]) => void;
  disabled: boolean;
};

const AttachmentActionModal = ({
  canAttach,
  onAttach,
  disabled
}: AttachmentActionModalProps) => {
  const ref = useRef<OneModalElement>();

  const t = useAppI18nContext();

  const handleAttach = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      try {
        const files: File[] = Array.from(event.target.files || []);

        if (!files.length) {
          throw new Error(t('alert:fileUploadRetry'));
        }
        onAttach(files);
      } catch (e) {
        toast.error({ title: (e as Error).message });
      }
    },
    [t, onAttach]
  );

  return (
    <>
      <FileButton
        alignSelf="start"
        label={t('createMessageActionsBtn', { context: 'attach' })}
        icon={<AttachFile />}
        onTrigger={(element: Nullable<HTMLInputElement>) => {
          canAttach ? element?.click() : ref.current?.open();
        }}
        onChange={handleAttach}
        accept={MimeType.Pdf}
        multiple={true}
        disabled={disabled}
      />
      <OneModal
        ref={ref}
        containerProps={{ width: '560px' }}
        cancel={{
          label: t('attachmentsModal', {
            context: 'button'
          })
        }}
      >
        {{
          header: (
            <Box>
              <OneHeading
                level={2}
                margin={{
                  bottom: 'medium',
                  left: 'small'
                }}
              >
                {t('attachmentsModal', {
                  context: 'title'
                })}
              </OneHeading>
              <Text
                margin={{
                  left: 'small'
                }}
              >
                {t('attachmentsModal', {
                  context: 'subtitle'
                })}
              </Text>
            </Box>
          ),
          action: <></>
        }}
      </OneModal>
    </>
  );
};

export default AttachmentActionModal;
