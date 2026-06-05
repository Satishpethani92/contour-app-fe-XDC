import React from 'react';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, Box, toast } from '@contour/ui-templates/components';
import { Download } from '@contour/ui-icons';
import { getLocArchivePdf } from 'src/appv2/services/loc';
import { MimeType, fileDownload } from 'src/appv2/utils/file';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';

/* TODO: Move to Appv2/features/DCOverview when export option enable on the overview page */

export const ExportLOCArchive = ({ id }) => {
  const { t } = useTranslation();
  const download = useCallback(async () => {
    if (!id) return;
    try {
      const res = await getLocArchivePdf(id);
      const fileName = `${id?.split('-')[0]}_${formatDateTime(
        new Date(),
        DateTimeFormat.ShortDate
      )}.zip`;
      fileDownload(res, fileName, { type: MimeType.Zip });
    } catch (e) {
      toast.error({ title: t('common.error.download') });
      console.error(e.message);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return (
    <Box flex direction="row" gap="xxsmall" justify="center" onClick={download}>
      <Download color="white" />
      <Text weight="bold">{t('common.label.exportToPdf')}</Text>
    </Box>
  );
};

export default ExportLOCArchive;
