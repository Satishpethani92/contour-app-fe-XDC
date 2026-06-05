import React from 'react';
import { TableCell, TableRow, Text } from '@contour/ui-templates/components';
import { Blank } from '@contour/ui-templates/icons';
import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { ExpandableNestedTableColumn } from 'src/appv2/components/ExpandableNestedTable/ExpandableNestedTable';
import FormActivityLogs from 'src/appv2/components/Form/FormActivityLogs';
import NoValue from 'src/appv2/components/NoValue';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import {
  ActivityLogDraftHistory,
  ActivityLogDraftHistoryActionLogUI,
  ActivityLogResponse
} from 'src/types';
import { useAppI18nContext } from '../../../../i18n';
import { formActivityLogsSelector } from '../../../../redux';

const ActivityLog = () => {
  const activityLogs = useSelector(formActivityLogsSelector);
  const t = useAppI18nContext();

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
          context: 'activityLog:presentationStatus'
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
        format: log =>
          log.actionLog ? (
            t(log.actionLog?.i18nKey, {
              through: log.actionLog?.through,
              to: log.actionLog?.to,
              party: log.actionLog?.party
            })
          ) : (
            <NoValue />
          ),
        formatExpandableItem: draft =>
          draft.actionLog?.i18nKey ? (
            t(draft.actionLog?.i18nKey, {
              through: draft.actionLog?.through
                ? t('activityLog', {
                    context: 'dpDraftThrough',
                    through: draft.actionLog?.through
                  })
                : '',
              to: draft.actionLog?.to,
              party: draft.actionLog?.party
            })
          ) : (
            <NoValue />
          ),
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
    [t]
  );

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
                    ? formatExpandableItem(item, cIndex) || '--'
                    : expandableItemKey && (
                        <Text wordBreak="break-all">
                          {String(item[expandableItemKey] ?? '--')}
                        </Text>
                      )}
                </TableCell>
              )
            )}
          </TableRow>
        );
      }),
    [logTableColumns]
  );
  return (
    <FormActivityLogs
      title={t('title', { context: 'activityLog' })}
      description={t('subTitle', { context: 'activityLog' })}
      activityLogs={activityLogs}
      logTableColumns={logTableColumns}
      isRowExpandable={row => row.draftHistory && row.draftHistory.length > 0}
      rowExpandableContent={renderExpandedContent}
      showExpandableIcon={activityLogs.some(log => log.draftHistory.length > 0)}
    />
  );
};

export default ActivityLog;
