import React, { useEffect } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { OneLoader } from '@contour/ui-templates';
import { BreadCrumbItemProps, Text } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import MainTwoColumnLayout from 'src/appv2/layouts/MainTwoColumnLayout';
import { useAppI18nContext } from '../i18n';
import { routes } from '../routes';
import { fetchAdminRole, fetchAdminRoleUsers, roleSelector } from '../redux';
import AdminsRolesRoleUsers from './AdminsRolesRoleUsers';
import AdminRolesRoleProfile from './AdminRolesRoleProfile';
import AdminRolesRoleAction from './AdminRolesRoleAction';

const AdminRolesRole = () => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const history = useHistory();
  const { id } = useParams<{ id: string }>();
  const role = useSelector(roleSelector(id));

  useEffect(() => {
    dispatch(fetchAdminRole(id)).then(() => {
      dispatch(fetchAdminRoleUsers(id));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const breadcrumbs: BreadCrumbItemProps[] = [
    {
      label: t('title'),
      onClick: () => {
        history.push(routes.Root);
      }
    }
  ];
  role && breadcrumbs.push({ label: role.name });

  return (
    <OneLoader
      full
      loading={pending}
      fallback={() => !role && <Text>{t('noRoleData')}</Text>}
    >
      {role && (
        <MainTwoColumnLayout title={role.name} crumbs={breadcrumbs}>
          {{
            left: (
              <>
                <AdminRolesRoleAction role={role} />
                <AdminsRolesRoleUsers role={role} />
              </>
            ),
            right: <AdminRolesRoleProfile role={role} />
          }}
        </MainTwoColumnLayout>
      )}
    </OneLoader>
  );
};

export default AdminRolesRole;
