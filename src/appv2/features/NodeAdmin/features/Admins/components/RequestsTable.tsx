import React from 'react';
import { useHistory } from 'react-router-dom';
import { OneTable } from '@contour/ui-templates/one';
import { Box, Button, Text } from '@contour/ui-templates/components';
import AvatarNameEmail from 'src/appv2/components/AvatarNameEmail';
import DateWithTip from 'src/appv2/components/DateWithTip';
import { useAppI18nContext } from '../i18n';
import { getAdminUserPath } from '../utils';
import { AdminUserRequestUI } from '../redux';

type RequestsTableProps = {
  data: AdminUserRequestUI[];
};

const RequestsTable = ({ data }: RequestsTableProps) => {
  const history = useHistory();
  const t = useAppI18nContext();

  return (
    <Box>
      <OneTable
        columns={[
          {
            label: t('column:user'),
            cellProps: {
              size: '1/2'
            },
            format: ({ email, name, originalId }) => (
              <AvatarNameEmail
                email={email}
                name={name}
                to={getAdminUserPath(originalId)}
              />
            )
          },
          {
            label: t('column:created'),
            format: ({ created }) => <DateWithTip value={created} />
          },
          {
            label: t('column:source'),
            format: ({ source }) => t('userSource', { context: source.state })
          },
          {
            label: t('column:event'),
            format: ({ event }) => t('userEvent', { context: event.state })
          },
          {
            label: t('column:options'),
            format: ({ originalId }) => (
              <Button
                plain
                label={
                  <Text color="brand" weight="bold">
                    {t('option')}
                  </Text>
                }
                onClick={() => history.push(getAdminUserPath(originalId))}
              />
            )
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
