import React, { useEffect } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { OneLoader } from '@contour/ui-templates';
import { BreadCrumbItemProps, Text } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import MainTwoColumnLayout from 'src/appv2/layouts/MainTwoColumnLayout';
import { useAppI18nContext } from '../i18n';
import { fetchAllAdminRoles, fetchAdminUser, adminSelector } from '../redux';
import { routes } from '../routes';
import AdminsUserPendingAlert from './AdminsUserPendingAlert';
import AdminsUserRoles from './AdminsUserRoles';
import AdminsUserProfile from './AdminsUserProfile';
import AdminsUserCreateAlert from './AdminsUserCreateAlert';
import AdminsUserEditAlert from './AdminsUserEditAlert';
import AdminsUserMfaAlert from './AdminsUserMfaAlert';

const AdminsUser = () => {
  const t = useAppI18nContext();
  const history = useHistory();
  const { id } = useParams<{ id: string }>();
  const [dispatch, pending] = useAppDispatch();
  const user = useSelector(adminSelector(id));

  useEffect(() => {
    dispatch(fetchAllAdminRoles()).then(() => {
      dispatch(fetchAdminUser(id));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const breadcrumbs: BreadCrumbItemProps[] = [
    {
      label: t('Admins'),
      onClick: () => {
        history.push(routes.Root);
      }
    }
  ];
  user && breadcrumbs.push({ label: user.name });

  return (
    <OneLoader
      full
      fallback={() => !user && <Text>{t('noUserData')}</Text>}
      loading={pending}
    >
      {user && (
        <MainTwoColumnLayout
          title={t('userDetails', { name: user.name })}
          crumbs={breadcrumbs}
        >
          {{
            left: (
              <>
                <AdminsUserPendingAlert user={user} />
                <AdminsUserCreateAlert user={user} />
                <AdminsUserEditAlert user={user} />
                <AdminsUserMfaAlert user={user} />
                <AdminsUserRoles user={user} />
              </>
            ),
            right: <AdminsUserProfile user={user} />
          }}
        </MainTwoColumnLayout>
      )}
    </OneLoader>
  );
};

export default AdminsUser;
