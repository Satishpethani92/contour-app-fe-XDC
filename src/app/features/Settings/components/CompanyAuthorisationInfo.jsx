import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import { Col } from '../../../layouts';

import { CompanyProfileFieldData, FieldTitle, Row } from './Elements';
import {
  NETWORK_AUTH_STATUS,
  NETWORK_AUTH_STATUS_TO_I18N
} from './Network/constants';
import NetworkUtils from './Network/NetworkUtils';

const CompanyAuthorisationInfo = ({ identity, authorisationStatus }) => {
  const { t } = useTranslation();
  return (
    <Row>
      <Col col={4}>
        <FieldTitle>
          {t('features.Settings.components.Network.label.authorisedProduct')}
        </FieldTitle>
      </Col>
      <Col>
        <StyledFieldData
          data-testid="authorisedProduct"
          isPending={NetworkUtils.isPendingStatus(authorisationStatus)}
          isRejected={NetworkUtils.isRejectedStatus(authorisationStatus)}
        >
          {authorisationStatus &&
            authorisationStatus !== NETWORK_AUTH_STATUS.DEAUTHORISED && (
              <span>{t('common.label.dc')}</span>
            )}
          {authorisationStatus &&
            NetworkUtils.isPendingStatus(authorisationStatus) && (
              <span>
                {' '}
                ({t(NETWORK_AUTH_STATUS_TO_I18N[authorisationStatus])})
              </span>
            )}
          {authorisationStatus &&
            NetworkUtils.isRejectedStatus(authorisationStatus) && (
              <span>
                {' '}
                ({t(NETWORK_AUTH_STATUS_TO_I18N[authorisationStatus])})
              </span>
            )}
        </StyledFieldData>
      </Col>
    </Row>
  );
};

const StyledFieldData = styled(CompanyProfileFieldData)`
  color: ${props => props.isPending && '#ff6400'};
  color: ${props => props.isRejected && '#c71515'};
  font-style: ${props => (props.isPending || props.isRejected) && 'italic'};
`;

export default CompanyAuthorisationInfo;
