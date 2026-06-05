import React from 'react';
import {
  Box,
  TableCell,
  TableRow,
  Text
} from '@contour/ui-templates/components';
import { OneModal } from '@contour/ui-templates/one';
import { Blank, Info } from '@contour/ui-templates/icons';
import { useAppI18nContext } from '../../i18n';
import {
  ActivityLogDraftHistory,
  ActivityLogDraftHistoryActionLogUI,
  ActivityLogResponse
} from 'src/types';
import { useCallback, useMemo } from 'react';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import FormActivityLogs from 'src/appv2/components/Form/FormActivityLogs';
import { ExpandableNestedTableColumn } from 'src/appv2/components/ExpandableNestedTable/ExpandableNestedTable';
import useFormActivityLogs from '../../hooks/useFormActivityLogs';
import NoValue from 'src/appv2/components/NoValue';

const SectionActivityLogs = () => {
  const t = useAppI18nContext();
  const { statusTypeContext, activityLogs } = useFormActivityLogs();

  const logTableColumns: ExpandableNestedTableColumn<
    ActivityLogResponse<ActivityLogDraftHistoryActionLogUI>,
    ActivityLogDraftHistory<ActivityLogDraftHistoryActionLogUI>
  >[] = useMemo(
    () => [
      {
        label: t('tableColumnHeading', {
          context: 'activityLog:party'
        }),
        key: 'identity',
        formatExpandableItem: draft => draft.actionLog?.draftUserDisplayName,
        cellProps: {
          size: '25%',
          align: 'left'
        }
      },
      {
        label: t('tableColumnHeading', {
          context: statusTypeContext
        }),
        format: log => (log.status ? t(log.status.i18nKey) : <NoValue />),
        cellProps: {
          size: '25%',
          align: 'left'
        }
      },
      {
        label: t('tableColumnHeading', {
          context: 'activityLog:action'
        }),
        format: ({ actionLog, comment }) => {
          if (!actionLog) return <NoValue />;
          let content: React.ReactNode = t(actionLog.i18nKey);
          if (comment) {
            content = (
              <Box direction="row" gap="small">
                <Text>{content}</Text>
                <OneModal
                  close
                  containerProps={{
                    width: { max: '100%' },
                    height: { max: '100%' },
                    overflow: {
                      vertical: 'scroll'
                    }
                  }}
                >
                  {{
                    header: t('field', { context: 'returnReason' }),
                    body: comment,
                    trigger: <Info />
                  }}
                </OneModal>
              </Box>
            );
          }
          return content;
        },
        formatExpandableItem: draft => {
          return draft.actionLog ? (
            t(draft.actionLog?.i18nKey, {
              context: draft.actionLog?.key
            })
          ) : (
            <NoValue />
          );
        },
        cellProps: {
          size: '25%',
          align: 'left'
        }
      },
      {
        label: t('tableColumnHeading', {
          context: 'activityLog:date'
        }),
        formatExpandableItem: draft =>
          formatDateTime(draft.dateTime, DateTimeFormat.LongDateShortTime),
        format: log =>
          formatDateTime(log.dateTime, DateTimeFormat.LongDateShortTime),
        cellProps: {
          size: '25%',
          align: 'left'
        }
      }
    ],
    [statusTypeContext, t]
  );

  /*
  @TODO: Migrate this to ExpandableNestedTable component to handle for common usage in other places.
  */
  const renderExpandedContent = useCallback(
    (row: ActivityLogResponse<ActivityLogDraftHistoryActionLogUI>) =>
      row.draftHistory.map((item, i) => {
        return (
          <TableRow key={`expandedRow-${i}`}>
            <TableCell>
              <Blank />
            </TableCell>
            {logTableColumns.map(
              (
                { expandableItemKey, formatExpandableItem, cellProps },
                cIndex
              ) => (
                <TableCell key={`expandedRowColcell-${cIndex}`} {...cellProps}>
                  {formatExpandableItem
                    ? formatExpandableItem(item, cIndex) || <NoValue />
                    : expandableItemKey &&
                      (item[expandableItemKey] ? (
                        <Text wordBreak="break-all">
                          {String(item[expandableItemKey])}
                        </Text>
                      ) : (
                        <NoValue />
                      ))}
                </TableCell>
              )
            )}
          </TableRow>
        );
      }),
    [logTableColumns]
  );

  return activityLogs.length ? (
    <FormActivityLogs
      title={t('section', { context: 'activityLog' })}
      description={t('sectionText', { context: 'activityLogs' })}
      activityLogs={activityLogs}
      logTableColumns={logTableColumns}
      isRowExpandable={row => row.draftHistory && row.draftHistory.length > 0}
      rowExpandableContent={renderExpandedContent}
      showExpandableIcon={activityLogs.some(log => log.draftHistory.length > 0)}
    />
  ) : null;
};

export default SectionActivityLogs;
