import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { isCurrentIdentityBankSelector } from 'src/appv2/modules/identity';
import { userCurrentSelector } from 'src/appv2/modules/user';
import styled from 'styled-components';

import BaseHint, { Header } from '../../../../../components/Common/BaseHint';
import NetworkUtils from '../NetworkUtils';

const NetworkRequestHint = ({ authorisationStatus, clientAuth }) => {
  const { t } = useTranslation();
  const currentUser = useSelector(userCurrentSelector);
  const isCurrentIdentityBank = useSelector(isCurrentIdentityBankSelector);

  const hasNetworkRequestToAct = NetworkUtils.hasNetworkRequestToAct(
    isCurrentIdentityBank,
    true,
    currentUser,
    clientAuth
  );

  return hasNetworkRequestToAct ? (
    <HintWrapper data-testid="NetworkRequestHint">
      <BaseHint
        message={'features.UserManagement.components.Hint.header'}
        params={{
          action: t(
            NetworkUtils.isPendingStatus(authorisationStatus)
              ? 'common.label.requested'
              : NetworkUtils.isRejectedStatus(authorisationStatus)
              ? 'common.label.rejected'
              : null
          ).toLowerCase(),
          draft: t(
            'features.Settings.components.Network.components.NetworkRequestHint.label.request'
          )
        }}
        showCloseButton={false}
      />
    </HintWrapper>
  ) : null;
};

const HintWrapper = styled.div`
  margin: 16px 16px 0 16px;
  ${Header} {
    border-left: 8px solid #ff6400;
    background-color: #ebf6ff;
    box-shadow: none;
  }
`;

export default NetworkRequestHint;
