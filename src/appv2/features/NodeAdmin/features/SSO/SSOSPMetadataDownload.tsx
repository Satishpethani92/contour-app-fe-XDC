import React, { useCallback, useState } from 'react';
import { Button, toast } from '@contour/ui-templates/components';
import { Download } from '@contour/ui-templates/icons';
import { generateSAMLMetadataXML } from 'src/appv2/services/sso';
import { fileDownload, MimeType } from 'src/appv2/utils/file';
import { useAppI18nContext } from './i18n';

type SSOSPMetadataDownloadProps = {
  disabled: boolean;
};

const Filename = 'Contour metadata.xml';

const SSOSPMetadataDownload = ({ disabled }: SSOSPMetadataDownloadProps) => {
  const t = useAppI18nContext();
  const [pending, setPending] = useState(false);

  const download = useCallback(async () => {
    try {
      setPending(true);

      const response = await generateSAMLMetadataXML();
      fileDownload(response, Filename, { type: MimeType.Xml });
    } catch (e) {
      toast.error({ title: (e as Error).message });
    } finally {
      setPending(false);
    }
  }, []);

  return !disabled ? (
    <Button
      alignSelf="start"
      label={t('downloadSamlMetadata')}
      icon={<Download />}
      disabled={pending}
      onClick={download}
    />
  ) : null;
};

export default SSOSPMetadataDownload;
