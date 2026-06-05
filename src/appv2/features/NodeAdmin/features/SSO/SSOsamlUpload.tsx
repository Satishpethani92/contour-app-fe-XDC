import React, { useCallback, useState } from 'react';
import { toast } from '@contour/ui-templates/components';
import { Upload } from '@contour/ui-templates/icons';
import { uploadSAML, UploadSAMLResponse } from 'src/appv2/services/sso';
import FileButton from 'src/appv2/components/FileButton';
import { isMatch } from 'src/appv2/utils/validation';
import { MimeType } from 'src/appv2/utils/file';
import { useAppI18nContext } from './i18n';

type SSOsamlUploadProps = {
  edit: boolean;
  disabled: boolean;
  onUpload: (idpValue: UploadSAMLResponse) => void;
};

const SSOsamlUpload = ({ edit, disabled, onUpload }: SSOsamlUploadProps) => {
  const t = useAppI18nContext();
  const [pending, setPending] = useState(false);

  const upload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      try {
        const file = event.target.files?.item(0);

        if (!file) {
          throw new Error(t('alert:fileUploadRetry'));
        }

        if (!isMatch(file.type, MimeType.Xml)) {
          throw new Error(t('alert:fileOnlyAllowed', { type: MimeType.Xml }));
        }

        const fileText = await file.text();

        setPending(true);

        const response = await uploadSAML(fileText);
        onUpload(response);
      } catch (e) {
        toast.error({ title: (e as Error).message });
      } finally {
        setPending(false);
      }
    },
    [t, onUpload]
  );

  return edit ? (
    <FileButton
      alignSelf="start"
      label={t('uploadXmlDocument')}
      icon={<Upload />}
      margin={{ bottom: 'large' }}
      disabled={disabled || pending}
      onChange={upload}
    />
  ) : null;
};

export default SSOsamlUpload;
