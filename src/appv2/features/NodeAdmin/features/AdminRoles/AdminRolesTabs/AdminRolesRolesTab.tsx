import React, { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  OneFiltersBox,
  OneFiltersPagination,
  OneFiltersSearch,
  OneLoader,
  OneTable
} from '@contour/ui-templates';
import { Box, Tag, Text } from '@contour/ui-templates/components';
import AnchorLink from 'src/appv2/components/AnchorLink';
import { PanelWithTitle } from 'src/appv2/components/Panel';
import { useAppDispatch } from 'src/store';
import { useAppI18nContext } from '../i18n';
import {
  fetchAdminRoles,
  rolesMetaSelector,
  rolesParamsSelector,
  rolesUISelector
} from '../redux';
import { getAdminDescription, getAdminRolePath } from '../utils';

const AdminRolessRolesTab = () => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const roles = useSelector(rolesUISelector);
  const params = useSelector(rolesParamsSelector);
  const meta = useSelector(rolesMetaSelector);

  useEffect(() => {
    dispatch(fetchAdminRoles.page());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChangePage = useCallback(
    (nextPage: number) => {
      dispatch(fetchAdminRoles.page({ page: nextPage }));
    },
    [dispatch]
  );

  return (
    <PanelWithTitle>
      <OneFiltersBox justify="between">
        <OneFiltersSearch
          type="TextInput"
          inputProps={{
            placeholder: t('searchRoleName'),
            value: params.name ?? '',
            onChange: name => {
              dispatch(fetchAdminRoles.page({ name }));
            }
          }}
        />
        <OneFiltersPagination
          page={params.page}
          step={params.size}
          numberItems={meta.totalElements}
          onChange={handleChangePage}
        />
      </OneFiltersBox>
      <OneLoader
        full
        loading={pending}
        fallback={() =>
          roles.length === 0 && (
            <Text
              color="dark-3"
              margin={{ vertical: 'small' }}
              textAlign="center"
            >
              {t('noRoles')}
            </Text>
          )
        }
      >
        <OneTable
          data={roles}
          columns={[
            {
              label: t('column:rolename'),
              format: ({ id, name, builtin, type, description }) => (
                <Box gap="xxsmall">
                  <Box direction="row" gap="xsmall">
                    <AnchorLink to={getAdminRolePath(id)} underline>
                      {name}
                    </AnchorLink>
                    {builtin && (
                      <Tag value={t('defaultSystemRole') as string} />
                    )}
                  </Box>
                  <Text size="small">
                    {getAdminDescription(description, type, t)}
                  </Text>
                </Box>
              )
            },
            {
              label: t('column:noOfUsers'),
              cellProps: { align: 'right' },
              format: ({ userCount }) => <Text>{userCount}</Text>
            }
          ]}
        />
      </OneLoader>
    </PanelWithTitle>
  );
};

export default AdminRolessRolesTab;
