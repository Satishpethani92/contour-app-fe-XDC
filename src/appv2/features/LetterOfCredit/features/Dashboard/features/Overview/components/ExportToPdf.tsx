import React from 'react';
import { useCallback } from 'react';

import { toast } from '@contour/ui-templates/components';
import { Menu } from '@contour/ui-templates/components';
import { ChevronDown } from '@contour/ui-templates/icons';
import { useAppI18nContext } from '../i18n';
import { getLocArchivePdf, getLocArchiveWord } from 'src/appv2/services';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import { MimeType, fileDownload } from 'src/appv2/utils/file';
import { useSelector } from 'react-redux';
import { locEntityIdSelector } from 'src/appv2/features/LetterOfCredit/redux';

const ExportToPdf = () => {
  const mt = useAppI18nContext();

  const uuid = useSelector(locEntityIdSelector);

  const downloadPdf = useCallback(async () => {
    if (!uuid) return;
    try {
      const res = await getLocArchivePdf(uuid);
      const fileName = `${uuid?.split('-')[0]}_${formatDateTime(
        new Date(),
        DateTimeFormat.ShortDate
      )}.zip`;
      fileDownload(res, fileName, { type: MimeType.Zip });
    } catch (e) {
      toast.error({ title: mt('common.error.download') });
      console.error((e as Error).message);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uuid]);

  const downloadWord = useCallback(async () => {
    if (!uuid) return;
    try {
      const res = await getLocArchiveWord(uuid);
      const fileName = `${uuid?.split('-')[0]}_${formatDateTime(
        new Date(),
        DateTimeFormat.ShortDate
      )}.docx`;
      fileDownload(res, fileName, { type: MimeType.Doc });
    } catch (e) {
      toast.error({ title: mt('common.error.download') });
      console.error((e as Error).message);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uuid]);

  const items = [
    {
      label: mt('exportToPdf'),
      onClick: downloadPdf
    },
    {
      label: mt('exportToWord'),
      onClick: downloadWord
    }
  ];

  return (
    <Menu
      icon={<ChevronDown color="white" />}
      label={mt('exportButton')}
      dropProps={{
        align: { top: 'bottom', right: 'right' }
      }}
      primary
      items={items}
      className="custom-export-button"
    />
  );
};

export default ExportToPdf;
