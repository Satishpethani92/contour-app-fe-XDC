import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import CompanySettingsButton from '../../../CompanySettings/components/CompanySettingsButton';
import { ButtonWrapper } from '../../Elements';
import {
  NETWORK_AUTH_PRODUCT,
  NETWORK_AUTH_STATUS,
  NETWORK_DETAIL_STEP
} from '../constants';
import NetworkUtils from '../NetworkUtils';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import { userCurrentSelector } from 'src/appv2/modules/user';

const NetworkActionFooter = ({
  clientAuth,
  authorisationStatus,
  networkStep,
  authProducts,
  actions
}) => {
  const { t } = useTranslation();
  const { clientId } = useParams();
  const currentUser = useSelector(userCurrentSelector);
  const [bnoCacheIsExpired] = useBNOCacheAlert();

  return (
    <ButtonWrapper>
      {authorisationStatus === NETWORK_AUTH_STATUS.AUTHORISED &&
        networkStep === NETWORK_DETAIL_STEP.VIEW && (
          <CompanySettingsButton
            data-testid="editAuthorisation"
            disabled={bnoCacheIsExpired}
            onClick={() => actions.setNetworkStep(NETWORK_DETAIL_STEP.EDIT)}
          >
            {t(
              'features.Settings.components.Network.components.NetworkActionFooter.button.editAuthorisation'
            )}
          </CompanySettingsButton>
        )}
      {authorisationStatus === NETWORK_AUTH_STATUS.AUTHORISED &&
        networkStep === NETWORK_DETAIL_STEP.EDIT && (
          <>
            <CompanySettingsButton
              data-testid="cancel"
              disabled={bnoCacheIsExpired}
              onClick={() => actions.resetAuthState()}
              secondary
            >
              {t('common.button.cancel')}
            </CompanySettingsButton>
            <CompanySettingsButton
              data-testid="submit"
              onClick={() => actions.deauthorise(clientId)}
              disabled={
                bnoCacheIsExpired || authProducts[NETWORK_AUTH_PRODUCT.DC]
              }
            >
              {t('common.button.submit')}
            </CompanySettingsButton>
          </>
        )}
      {authorisationStatus === NETWORK_AUTH_STATUS.DEAUTHORISED &&
        networkStep === NETWORK_DETAIL_STEP.VIEW && (
          <CompanySettingsButton
            data-testid="authorise"
            disabled={bnoCacheIsExpired}
            onClick={() => actions.setNetworkStep(NETWORK_DETAIL_STEP.EDIT)}
          >
            {t(
              'features.Settings.components.Network.components.NetworkActionFooter.button.authorise'
            )}
          </CompanySettingsButton>
        )}
      {authorisationStatus === NETWORK_AUTH_STATUS.DEAUTHORISED &&
        networkStep === NETWORK_DETAIL_STEP.EDIT && (
          <>
            <CompanySettingsButton
              data-testid="cancel"
              disabled={bnoCacheIsExpired}
              onClick={() => actions.resetAuthState()}
              secondary
            >
              {t('common.button.cancel')}
            </CompanySettingsButton>
            <CompanySettingsButton
              data-testid="submit"
              onClick={() => actions.authorise(clientId)}
              disabled={
                bnoCacheIsExpired || !authProducts[NETWORK_AUTH_PRODUCT.DC]
              }
            >
              {t('common.button.submit')}
            </CompanySettingsButton>
          </>
        )}
      {NetworkUtils.isPendingStatus(authorisationStatus) &&
        clientAuth?.status.createdBy !== currentUser.scopedId &&
        networkStep === NETWORK_DETAIL_STEP.VIEW && (
          <CompanySettingsButton
            data-testid="verify"
            disabled={bnoCacheIsExpired}
            onClick={() => actions.setNetworkStep(NETWORK_DETAIL_STEP.EDIT)}
          >
            {t('common.button.verify')}
          </CompanySettingsButton>
        )}
      {NetworkUtils.isPendingStatus(authorisationStatus) &&
        clientAuth?.status.createdBy !== currentUser.scopedId &&
        networkStep === NETWORK_DETAIL_STEP.EDIT && (
          <>
            <CompanySettingsButton
              data-testid="reject"
              disabled={bnoCacheIsExpired}
              onClick={() => actions.rejectNetworkAuthRequest(clientId)}
              secondary
            >
              {t('common.button.reject')}
            </CompanySettingsButton>
            <CompanySettingsButton
              data-testid="verify"
              disabled={bnoCacheIsExpired}
              onClick={() => actions.verifyNetworkAuthRequest(clientId)}
            >
              {t('common.button.verify')}
            </CompanySettingsButton>
          </>
        )}
      {NetworkUtils.isRejectedStatus(authorisationStatus) &&
        clientAuth?.status.createdBy === currentUser.scopedId && (
          <CompanySettingsButton
            data-testid="delete"
            disabled={bnoCacheIsExpired}
            onClick={() => actions.deleteNetworkAuthRequest(clientId)}
          >
            {t('common.button.delete')}
          </CompanySettingsButton>
        )}
    </ButtonWrapper>
  );
};

export default NetworkActionFooter;
