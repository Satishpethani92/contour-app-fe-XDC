import React, { useEffect } from 'react';
import { Anchor, DataTable, Text } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { useSelector } from 'react-redux';
import { AuditLogContent } from 'src/types';
import { OneFiltersBox, OneFiltersPagination } from '@contour/ui-templates';
import AvatarNameEmail from 'src/appv2/components/AvatarNameEmail';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import MainTwoColumnLayout from 'src/appv2/layouts/MainTwoColumnLayout';
import Panel from 'src/appv2/components/Panel';
import { useAppI18nContext } from './i18n';
import AuditLogNoResults from './components/AuditLogNoResults';
import {
  auditLogRequestSelector,
  auditLogSelector,
  auditLogTotalElementsSelector,
  hasFiltersSelector,
  resetFilters,
  setPage,
  auditLogPageSelector
} from './redux';
import { fetchAllAdminUsers, fetchAuditLog } from './redux/thunk';
import AuditLogExport from './components/AuditLogExport';
import AuditLogFilters from './components/AuditLogFilters';
import { AuditLogEventI18nMap } from './redux/common';

export const AuditLogTable = () => {
  const [dispatch] = useAppDispatch();
  const list = useSelector(auditLogSelector);
  const request = useSelector(auditLogRequestSelector);
  const totalElements = useSelector(auditLogTotalElementsSelector);
  const hasFilters = useSelector(hasFiltersSelector);
  const pageParam = useSelector(auditLogPageSelector);

  useEffect(() => {
    dispatch(fetchAllAdminUsers());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchAuditLog());
  }, [dispatch, request]);

  const mt = useAppI18nContext();

  return (
    <MainTwoColumnLayout
      title={mt('title')}
      subtitle={mt('subHeader')}
      action={<AuditLogExport />}
    >
      <Panel contentProps={{ background: 'white' }}>
        {hasFilters && (
          <Anchor
            color="brand"
            margin={{ left: 'small', top: 'small' }}
            onClick={() => dispatch(resetFilters())}
          >
            {mt('reset', { context: 'all' })}
          </Anchor>
        )}
        <OneFiltersBox justify="lastEnd" pad="none">
          <AuditLogFilters />
          <OneFiltersPagination
            page={pageParam?.page}
            step={pageParam?.size}
            size="small"
            numberItems={totalElements || 0}
            onChange={(page: number) => {
              dispatch(setPage(page));
            }}
          />
        </OneFiltersBox>
        <DataTable
          columns={[
            {
              property: 'action',
              header: mt('column:event'),
              sortable: false,
              render: (item: AuditLogContent) => (
                <Text>{mt(AuditLogEventI18nMap[item.action])}</Text>
              )
            },
            {
              property: 'email',
              header: mt('column:admins'),
              sortable: false,
              render: (item: AuditLogContent) => (
                <AvatarNameEmail name={item.email} />
              )
            },
            {
              property: 'ipAddress',
              header: mt('column:ipAddress'),
              sortable: false
            },
            {
              property: 'recordedAt',
              header: mt('column:date'),
              sortable: true,
              render: (item: AuditLogContent) => (
                <Text>
                  {formatDateTime(
                    item.recordedAt,
                    DateTimeFormat.LongDateShortTime
                  )}
                </Text>
              )
            },
            {
              property: 'status',
              header: mt('column:status'),
              sortable: false,
              render: (item: AuditLogContent) => (
                <Text>
                  {mt('statuses', { context: item.status.toLowerCase() })}
                </Text>
              )
            }
          ]}
          data={list}
          rowDetails={
            ((item: AuditLogContent) => (
              <Text margin={{ left: 'xlarge' }}>{item.description}</Text>
            )) as any
          }
        />
        {!list?.length && <AuditLogNoResults />}
      </Panel>
    </MainTwoColumnLayout>
  );
};

export default AuditLogTable;
