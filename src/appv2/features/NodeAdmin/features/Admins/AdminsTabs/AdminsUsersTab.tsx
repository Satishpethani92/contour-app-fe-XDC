import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import {
  OneFiltersSearch,
  OneFiltersPagination,
  OneLoader
} from '@contour/ui-templates';
import {
  Box,
  Button,
  DataTable,
  Grid,
  Text,
  toast
} from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import StatusIndicator from 'src/appv2/components/StatusIndicator';
import { PanelWithTitle } from 'src/appv2/components/Panel';
import AvatarNameEmail from 'src/appv2/components/AvatarNameEmail';
import DateWithTip from 'src/appv2/components/DateWithTip';
import { resetNodeAdminOnboardingToken } from 'src/appv2/services';
import { AdminRolesText } from '../components/AdminRolesText';
import {
  hideHero,
  fetchAdminUsers,
  adminsSelector,
  adminsPaginationSelector,
  adminsParamsSelector,
  AdminUserInfoUI
} from '../redux';
import { getAdminUserPath } from '../utils';
import { useAppI18nContext } from '../i18n';
import AdminStatusFilter from './AdminStatusFilter';

const AdminsTabs = () => {
  const [dispatch, pending] = useAppDispatch();
  const [sortDir, setSortDir] = useState<'asc' | 'desc' | undefined>();
  const admins = useSelector(adminsSelector);
  const pagination = useSelector(adminsPaginationSelector);
  const params = useSelector(adminsParamsSelector);
  const t = useAppI18nContext();
  const history = useHistory();

  useEffect(
    () => {
      dispatch(fetchAdminUsers.page());
      dispatch(hideHero());
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const handleChangePage = useCallback(
    (nextPage: number) => {
      dispatch(fetchAdminUsers.page({ page: nextPage }));
    },
    [dispatch]
  );

  const handleSearchFilter = useCallback(
    (keyword: string) => {
      dispatch(fetchAdminUsers.page({ keyword }));
    },
    [dispatch]
  );

  const handleSortTimestamp = useCallback(
    ({ direction }: { direction: 'asc' | 'desc' }) => {
      setSortDir(direction);
      if (direction === 'asc') {
        dispatch(fetchAdminUsers.ascend());
      } else {
        dispatch(fetchAdminUsers.descend());
      }
    },
    [dispatch]
  );

  const handleAdminAction = (datum: AdminUserInfoUI) => () => {
    if (!datum.status.pending) {
      history.push(getAdminUserPath(datum.id));
    } else {
      resetNodeAdminOnboardingToken(datum.id).then(
        () =>
          toast.success({
            title: t('toast:resendInvite', { context: 'success' })
          }),
        () =>
          toast.error({
            title: t('toast:resendInvite', { context: 'error' })
          })
      );
    }
  };

  return (
    <PanelWithTitle>
      <Box
        align="center"
        border={{ side: 'bottom' }}
        direction="row"
        justify="between"
        pad="small"
      >
        <Grid align="center" columns={['360px', 'max-content']} gap="small">
          <OneFiltersSearch
            type="TextInput"
            inputProps={{
              placeholder: t('searchByUsernameOrEmail'),
              value: params.keyword ?? '',
              onChange: handleSearchFilter
            }}
          />
          <AdminStatusFilter />
        </Grid>
        <OneFiltersPagination
          onChange={handleChangePage}
          numberItems={pagination.totalElements}
          page={pagination.number}
          pageLabel={(start, end, total) =>
            t('list.length', {
              first: start,
              last: end,
              length: total
            })
          }
          step={pagination.size}
        />
      </Box>
      <OneLoader
        full
        loading={pending}
        fallback={() =>
          pagination.totalElements === 0 && (
            <Text
              color="dark-3"
              margin={{ vertical: 'small' }}
              textAlign="center"
            >
              {t('noUsers')}
            </Text>
          )
        }
      >
        <DataTable
          columns={[
            {
              property: 'user',
              header: t('column:user'),
              sortable: false,
              render: ({ name, email, id }) => (
                <AvatarNameEmail
                  name={name}
                  email={email}
                  to={getAdminUserPath(id)}
                />
              )
            },
            {
              property: 'lastActivityTimestamp',
              header: t('column:lastActivity'),
              sortable: true,
              render: ({ lastActivityTimestamp, status }) => (
                <DateWithTip
                  value={lastActivityTimestamp}
                  tip={status.pending ? t('userInvitedTip') : undefined}
                />
              )
            },
            {
              property: 'source',
              header: t('column:source'),
              sortable: false,
              render: ({ source }) => t('userSource', { context: source.state })
            },
            {
              property: 'type',
              header: t('column:userType'),
              sortable: false,
              render: datum => <AdminRolesText user={datum} />
            },
            {
              property: 'status',
              header: t('column:userStatus'),
              sortable: false,
              render: ({ status }) => (
                <StatusIndicator type="active" state={status} />
              )
            },
            {
              property: 'options',
              header: t('column:options'),
              sortable: false,
              render: datum => (
                <Button
                  label={
                    <Text color="brand" weight="bold">
                      {t('option', { context: datum.status.state })}
                    </Text>
                  }
                  onClick={handleAdminAction(datum)}
                  plain
                />
              )
            }
          ]}
          data={admins}
          sort={
            sortDir && {
              property: 'lastActivityTimestamp',
              direction: sortDir
            }
          }
          onSort={handleSortTimestamp}
        />
      </OneLoader>
    </PanelWithTitle>
  );
};

export default AdminsTabs;
