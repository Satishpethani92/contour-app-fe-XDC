import { OneHeaderDrop } from '@contour/ui-templates';
import { Box, Text, toast } from '@contour/ui-templates/components';
import { Tick } from '@contour/ui-templates/icons';
import React, { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAppDispatch } from 'src/store';
import { Membership } from 'src/types';
import { switchUserIdentity } from 'src/appv2/services';
import {
  loadUserData,
  logoutApp,
  setAndloadIdentityRelatedDetails,
  setInitialized
} from 'src/appv2/modules/app';
import { fetchCurrentUser, userCurrentSelector } from 'src/appv2/modules/user';
import {
  MainRoutes,
  useIsNodeAdminRoute,
  useRouteHome
} from 'src/appv2/routes';
import { routes } from 'src/appv2/features/NodeAdmin/routes';
import { customizeApplicationTitle } from 'src/appv2/utils/browser';
import {
  currentIdentitySelector,
  switchIdentityListSelector
} from 'src/appv2/modules/identity';

const HeaderAvatarDrop = () => {
  const { t } = useTranslation();
  const [dispatch] = useAppDispatch();
  const history = useHistory();
  const [goHome] = useRouteHome();
  const isNodeAdminRoute = useIsNodeAdminRoute();
  const user = useSelector(userCurrentSelector);
  const currentIdentity = useSelector(currentIdentitySelector);
  const identities = useSelector(switchIdentityListSelector);
  const identityList = useMemo(() => {
    /** @todo migrate identity slice */
    const list = [...identities] as Membership[];
    if (currentIdentity) list.unshift(currentIdentity);
    return list.map(identity =>
      currentIdentity?.clientId === identity.clientId
        ? {
            element: (
              <Box pad="small" direction="row" justify="between">
                <Text truncate>
                  {identity.membershipMetadata?.displayName || ''}
                </Text>
                <Tick />
              </Box>
            )
          }
        : {
            label: identity.membershipMetadata?.displayName || identity.party,
            onClick: () => {
              dispatch(setInitialized(false));
              switchUserIdentity(identity.party)
                .then(() => dispatch(fetchCurrentUser()))
                .then(() => dispatch(loadUserData()))
                .then(() => dispatch(setAndloadIdentityRelatedDetails()))
                .then(() => dispatch(setInitialized(true)))
                .then(() => goHome())
                .catch(() => {
                  toast.error({
                    title: t('common.header.SwitchIdentities.error')
                  });
                  dispatch(setInitialized(true));
                })
                .finally(() => {
                  customizeApplicationTitle(
                    t('common.label.contour', {
                      productName: process.env.PRODUCT_NAME
                    }),
                    identity.membershipMetadata?.displayName || ''
                  );
                });
            }
          }
    );
  }, [currentIdentity, dispatch, goHome, identities, t]);
  const menuActions = useMemo(
    () => [
      {
        label: t('components.Custom.Header.button.account'),
        onClick: () => {
          history.push(
            isNodeAdminRoute ? routes.UserProfile : MainRoutes.ACCOUNT_SETTINGS
          );
        }
      }
    ],
    [history, isNodeAdminRoute, t]
  );
  const handleLogout = useCallback(() => {
    dispatch(logoutApp()).finally(() => {
      customizeApplicationTitle(
        t('common.label.contour', { productName: process.env.PRODUCT_NAME }),
        ''
      );
      history.push(
        isNodeAdminRoute ? MainRoutes.NODE_ADMIN_LOGIN : MainRoutes.LOGIN
      );
    });
  }, [dispatch, history, isNodeAdminRoute, t]);

  if (!user) return null;
  return (
    <OneHeaderDrop
      identitiesLabel={t('common.header.SwitchIdentities.title')}
      identities={identityList}
      userEmail={user.email}
      userName={user.displayName}
      logoutLabel={t('components.Custom.Header.button.logout', {
        context: identities.length ? 'multiIdentity' : undefined
      })}
      onLogout={handleLogout}
      actions={menuActions}
    />
  );
};

export default HeaderAvatarDrop;
