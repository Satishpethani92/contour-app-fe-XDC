import React from 'react';
import { OneTable } from '@contour/ui-templates/one';
import { Box, Text } from '@contour/ui-templates/components';
import DateWithTip from 'src/appv2/components/DateWithTip';
import { useAppI18nContext } from '../i18n';
import { getAdminRolePath } from '../utils';
import { AdminRoleRequestUI } from '../redux';
import RoleNameDescription from './RoleNameDescription';

type RequestsTableProps = {
  data: AdminRoleRequestUI[];
};

const RequestsTable = ({ data }: RequestsTableProps) => {
  const t = useAppI18nContext();

  return (
    <Box>
      <OneTable
        columns={[
          {
            label: t('column:rolename'),
            cellProps: {
              size: '1/2'
            },
            format: ({ name, description, originalId }) => (
              <RoleNameDescription
                name={name}
                description={description}
                to={getAdminRolePath(originalId)}
              />
            )
          },
          {
            label: t('column:event'),
            format: ({ event }) => t('event', { context: event })
          },
          {
            label: t('column:date'),
            format: ({ requestedDate }) => <DateWithTip value={requestedDate} />
          }
        ]}
        data={data}
      />
      {data.length === 0 && (
        <Text color="dark-3" margin={{ vertical: 'small' }} textAlign="center">
          {t('noRequests')}
        </Text>
      )}
    </Box>
  );
};

export default RequestsTable;
