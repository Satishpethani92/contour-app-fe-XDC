import React, { useEffect, useMemo } from 'react';
import { useHistory } from 'react-router-dom';
import { OneLoader } from '@contour/ui-templates';
import { BreadCrumbItemProps } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import MainTwoColumn from 'src/appv2/layouts/MainTwoColumnLayout';
import { useNodeIdentityIdParam, useNodeIdentityDetails } from '../hooks';
import { useAppI18nContext } from '../i18n';
import { getNodeIdentityDetails } from '../redux';
import { routes } from '../routes';
import IdentityInfo from './IdentityInfo';
import IdentityAdminUsers from './IdentityAdminUsers';
import IdentityActivityHistory from './IdentityActivityHistory';

export default () => {
  const [dispatch, pending] = useAppDispatch({ start: true });
  const history = useHistory();
  const t = useAppI18nContext();
  const id = useNodeIdentityIdParam();
  const nodeDetails = useNodeIdentityDetails();

  useEffect(() => {
    dispatch(getNodeIdentityDetails(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const crumbs = useMemo(() => {
    const crumbList: BreadCrumbItemProps[] = [
      {
        label: t('identities'),
        onClick: () => {
          history.push(routes.Root);
        }
      }
    ];
    crumbList.push(
      nodeDetails
        ? { label: nodeDetails.displayName }
        : { label: t('identityNotFound', { context: 'crumb' }) }
    );
    return crumbList;
  }, [history, nodeDetails, t]);

  const title = useMemo(
    () => (nodeDetails ? nodeDetails.displayName : t('identityNotFound')),
    [nodeDetails, t]
  );

  return (
    <OneLoader full loading={pending}>
      <MainTwoColumn crumbs={crumbs} title={title}>
        {{
          left: (
            <>
              <IdentityInfo />
              <IdentityAdminUsers />
              <IdentityActivityHistory />
            </>
          )
        }}
      </MainTwoColumn>
    </OneLoader>
  );
};
