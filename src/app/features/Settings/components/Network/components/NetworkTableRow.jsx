import React from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { useSelector } from 'react-redux';
import { useHistory, useRouteMatch } from 'react-router-dom';
import styled from 'styled-components';

import { ListRow, StyledGridColumn, StyledGridRow } from '../../Elements';
import {
  NETWORK_AUTH_STATUS_TO_I18N,
  NETWORK_AUTH_STATUS,
  NETWORK_TAB
} from '../constants';
import NetworkUtils from '../NetworkUtils';
import { membershipDisplayName } from 'src/appv2/utils/api/membership';
import { userCurrentSelector } from 'src/appv2/modules/user';

const NetworkTableRow = ({
  identity,
  isCurrentIdentityBank,
  isCompanySettings,
  currentTab,
  clientAuth,
  isAllowedBank
}) => {
  const { t } = useTranslation();
  const history = useHistory();
  const { url } = useRouteMatch();
  const currentUser = useSelector(userCurrentSelector);

  const authorisationStatus = isCurrentIdentityBank
    ? NetworkUtils.getStatusFromClientAuth(clientAuth, isCompanySettings)
    : NetworkUtils.getStatusFromIsAllowedBank(isAllowedBank);

  const hasNetworkRequestToAct = NetworkUtils.hasNetworkRequestToAct(
    isCurrentIdentityBank,
    isCompanySettings,
    currentUser,
    clientAuth
  );

  const handleRowClick = () => history.push(`${url}/${identity.clientId}`);

  return (
    <ListRow>
      <StyledGridRow
        data-testid={'row'}
        shouldHighlight={hasNetworkRequestToAct}
        hoverHighlight
        onClick={handleRowClick}
      >
        <StyledGridColumn
          data-testid={'contourId'}
          lg={2}
          horizontalGutter={64}
        >
          {identity.clientId}
        </StyledGridColumn>
        <StyledGridColumn data-testid={'partyName'} lg={5}>
          {membershipDisplayName(identity)}
        </StyledGridColumn>
        {!(
          (isCurrentIdentityBank && currentTab === NETWORK_TAB.ALL_BANKS) ||
          (!isCurrentIdentityBank && currentTab === NETWORK_TAB.ALL_CORPS)
        ) && (
          <>
            <StatusWrapper
              data-testid={'authorisationStatus'}
              lg={3}
              isPending={NetworkUtils.isPendingStatus(authorisationStatus)}
              isRejected={NetworkUtils.isRejectedStatus(authorisationStatus)}
            >
              {authorisationStatus === NETWORK_AUTH_STATUS.AUTHORISED && (
                <SVG src="/assets/svgs/green-tick-in-circle.svg" />
              )}
              <span>{t(NETWORK_AUTH_STATUS_TO_I18N[authorisationStatus])}</span>
            </StatusWrapper>
            <StyledGridColumn data-testid={'authorisationProduct'} lg={2}>
              {authorisationStatus &&
                (authorisationStatus === NETWORK_AUTH_STATUS.AUTHORISED ||
                  authorisationStatus ===
                    NETWORK_AUTH_STATUS.DEAUTHORISATION_REJECTED ||
                  authorisationStatus ===
                    NETWORK_AUTH_STATUS.PENDING_DEAUTHORISATION) &&
                t('common.label.dc')}
            </StyledGridColumn>
          </>
        )}
      </StyledGridRow>
    </ListRow>
  );
};

const StatusWrapper = styled(StyledGridColumn)`
  font-style: ${props => props.isPending && 'italic'};
  color: ${props => props.isPending && '#afafaf'};
  color: ${props => props.isRejected && '#c71515'};

  svg,
  span {
    vertical-align: middle;
  }

  svg {
    margin-right: 8px;
  }
`;

export default NetworkTableRow;
