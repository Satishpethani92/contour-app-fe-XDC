import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';
import Loader from '../../../../components/Common/Loader';
import {
  NetworkActionFooter,
  NetworkClientAuthForm,
  NetworkCompanyProfile,
  NetworkRequestHint
} from './components';
import { NETWORK_DETAIL_STEP } from './constants';
import {
  useFetchAllowedBankSet,
  useFetchClientAuthMap,
  useNetworkAuthState
} from './hooks';
import NetworkUtils from './NetworkUtils';
import { membershipIsBank } from 'src/appv2/utils/api/membership';
import { isVersionCompatible, Feature } from 'src/appv2/utils/version';
import { Alert } from '@contour/ui-templates/components';
import { useTranslation } from 'react-i18next';
import { isIdentityAdminSelector } from 'src/appv2/modules/user';
import {
  currentIdentitySelector,
  identityListSelector,
  isCurrentIdentityBankSelector
} from 'src/appv2/modules/identity';
import { cordaVersionMapSelector } from 'src/appv2/modules/identity';

const NetworkDetailView = ({ isCompanySettings }) => {
  const { clientId } = useParams();

  const canEditClientAuth = useSelector(isIdentityAdminSelector);

  const identityList = useSelector(identityListSelector);
  const isCurrentIdentityBank = useSelector(isCurrentIdentityBankSelector);
  const selectedIdentity = useMemo(
    () => identityList.find(it => it.clientId?.toString() === clientId),
    [identityList, clientId]
  );
  const { clientAuthMap = new Map(), isLoading: isClientAuthLoading } =
    useFetchClientAuthMap(isCurrentIdentityBank);
  const { allowedBankSet = new Set(), isLoading: isAllowedBankLoading } =
    useFetchAllowedBankSet(isCurrentIdentityBank);
  const clientAuth = clientAuthMap.get(parseInt(clientId));
  const isAllowedBank = allowedBankSet.has(selectedIdentity.party);
  const currentIdentity = useSelector(currentIdentitySelector);
  const cordaVersionMap = useSelector(cordaVersionMapSelector);
  const { t } = useTranslation();
  /**
   * @description
   * MultiIdentity backward compatablity constraints
   * Default 8.0 Identity can transact with versions lower than 8.0.0
   * Child Identity can only transact with versions >= 8.0.0
   */
  const canAuthoriseIdentity =
    currentIdentity?.party === currentIdentity?.parentParty ||
    isVersionCompatible(
      Feature.MultiIdentity,
      cordaVersionMap?.get(selectedIdentity?.party)?.cordappVersion
    );
  const { authState, actions } = useNetworkAuthState(clientAuth);

  const authorisationStatus = isCurrentIdentityBank
    ? NetworkUtils.getStatusFromClientAuth(clientAuth, isCompanySettings)
    : NetworkUtils.getStatusFromIsAllowedBank(isAllowedBank);

  const canEditAuth =
    isCompanySettings &&
    isCurrentIdentityBank &&
    !membershipIsBank(selectedIdentity) &&
    canEditClientAuth &&
    canAuthoriseIdentity;

  const identityName = selectedIdentity?.membershipMetadata?.displayName;

  return selectedIdentity ? (
    <Loader isLoading={isClientAuthLoading || isAllowedBankLoading}>
      <div data-testid="NetworkDetailView">
        <CompanyNameBanner isCompanySettings={isCompanySettings}>
          {identityName}
        </CompanyNameBanner>
        {!canAuthoriseIdentity && (
          <Alert
            type="warning"
            message={t('alert.versionNotSupported', { identityName })}
          />
        )}
        {canEditAuth && (
          <NetworkRequestHint
            clientAuth={clientAuth}
            authorisationStatus={authorisationStatus}
          />
        )}
        <Content isCompanySettings={isCompanySettings}>
          {authState.networkStep === NETWORK_DETAIL_STEP.VIEW && (
            <NetworkCompanyProfile
              identity={selectedIdentity}
              authorisationStatus={authorisationStatus}
            />
          )}
          {authState.networkStep === NETWORK_DETAIL_STEP.EDIT && (
            <NetworkClientAuthForm
              authorisationStatus={authorisationStatus}
              authProducts={authState.authProducts}
              updateAuthProducts={actions.updateAuthProducts}
            />
          )}
        </Content>
        {canEditAuth && (
          <NetworkActionFooter
            clientAuth={clientAuth}
            authorisationStatus={authorisationStatus}
            networkStep={authState.networkStep}
            authProducts={authState.authProducts}
            actions={actions}
          />
        )}
      </div>
    </Loader>
  ) : null;
};

const CompanyNameBanner = styled.div`
  height: 200px;
  background-color: ${props =>
    props.isCompanySettings ? '#002355' : props.theme.primary_color};
  position: relative;
  font-size: 36px;
  font-weight: bold;
  color: rgba(256, 256, 256, 0.2);
  padding: 124px 90px 32px;
`;

const Content = styled.div`
  padding: ${props => (props.isCompanySettings ? '40px 90px' : '40px 32px')};
`;

export default NetworkDetailView;
