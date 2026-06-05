import React from 'react';
import { OneTable, OneTableColumn } from '@contour/ui-templates';
import { Box } from '@contour/ui-templates/components';
import { downloadFile } from 'src/app/services';
import { useMemo } from 'react';
import { nameParser } from 'src/app/pipes';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import { MessageAttachmentsToUI, ThreadsToUI } from 'src/types';
import { useAppI18nContext } from 'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages/i18n';
import AnchorWithMiddleEllipsisAndHover from 'src/appv2/components/AnchorWithMiddleEllipsisAndHover';

const FilesTab = ({ selectedThread }: { selectedThread: ThreadsToUI }) => {
  const mt = useAppI18nContext();

  const threadAttachments = useMemo(
    () =>
      selectedThread.messages.flatMap(msg =>
        msg.UIMessageData.attachments.map(att => ({
          id: att.id,
          name: att.name,
          size: att.size,
          senderParty: msg.UIMessageData.author,
          creationTimestamp: msg.UIMessageData.creationTime
        }))
      ),
    [selectedThread.messages]
  );
  const defaultFilesTableColumns: OneTableColumn<MessageAttachmentsToUI>[] =
    useMemo(
      () => [
        {
          label: mt('files', { context: 'fileNameLabel' }),
          cellProps: {
            size: 'small'
          },
          format: file => (
            <AnchorWithMiddleEllipsisAndHover
              label={file.name}
              size="medium"
              weight="normal"
              color="brand"
              underline
              onClick={() => downloadFile(file.id, file.name)}
            />
          )
        },
        {
          label: mt('files', { context: 'fromLabel' }),
          cellProps: {
            size: '30%'
          },
          format: file => nameParser.beautify(file.senderParty!)
        },
        {
          label: mt('files', { context: 'updatedAtLabel' }),
          cellProps: {
            size: '40%',
            align: 'center'
          },
          format: file =>
            formatDateTime(
              file.creationTimestamp,
              DateTimeFormat.LongDateShortTime
            )
        }
      ],
      [mt]
    );

  return (
    <Box flex pad="large" fill>
      <Box border="horizontal">
        <OneTable
          columns={defaultFilesTableColumns}
          data={threadAttachments || []}
          noDataMessage={mt('files', { context: 'noFiles' })}
        />
      </Box>
    </Box>
  );
};

export default FilesTab;
