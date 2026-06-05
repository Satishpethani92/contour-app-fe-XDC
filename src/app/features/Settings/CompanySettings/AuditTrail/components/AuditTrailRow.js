import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import {
  StyledTd,
  TdWithLoading,
  TrWithLoading
} from '../../../../../components/Common/Table';
import { format } from '../../../../../wrappers/datefns';
import {
  getI18nKeyFromAuditTrailAction,
  getI18nKeyFromAuditTrailStatus
} from '../utils';

const AuditTrailRow = ({ isLoading, row }) => {
  const { recordedAt, ipAddress, email, action, status, description } = row;
  const [isExpanded, setIsExpanded] = useState(false);
  const { t } = useTranslation();

  return (
    <>
      <Row
        isLoading={isLoading}
        isExpanded={isExpanded}
        noBorderBottom={isExpanded}
        isBold={isExpanded}
        onClick={() => setIsExpanded(isExpanded => !isExpanded)}
      >
        <StyledTd />
        <TdWithLoading isLoading={isLoading}>
          {formatDate(recordedAt)}
        </TdWithLoading>
        <TdWithLoading isLoading={isLoading}>{ipAddress}</TdWithLoading>
        <TdWithLoading isLoading={isLoading}>{email || '-'}</TdWithLoading>
        <TdWithLoading isLoading={isLoading}>
          {t(getI18nKeyFromAuditTrailAction(action))}
        </TdWithLoading>
        <TdWithLoading isLoading={isLoading}>
          {t(getI18nKeyFromAuditTrailStatus(status))}
        </TdWithLoading>
        <StyledTd>
          <Icon isExpanded={isExpanded}>
            <SVG src="/assets/svgs/arrow-right-d.svg" />
          </Icon>
        </StyledTd>
      </Row>
      {isExpanded && (
        <Row isExpanded={isExpanded} onClick={() => setIsExpanded(false)}>
          <StyledTd />
          <StyledTd colSpan="6">
            {description?.replace(
              action,
              t(getI18nKeyFromAuditTrailAction(action))
            )}
          </StyledTd>
        </Row>
      )}
    </>
  );
};

const formatDate = date => {
  if (date) {
    return format(date, 'yy/MM/dd, HH:mm');
  } else {
    return null;
  }
};

const Icon = styled.span`
  transition: all 0.1s;
  display: inline-block;
  transform: ${props => (props.isExpanded ? 'rotate(90deg)' : 'rotate(0deg)')};
`;

const Row = styled(TrWithLoading)`
  border: ${props => props.noBorderBottom && 'none'};
  background-color: ${props => props.isExpanded && '#ebf6ff'};
  font-weight: ${props => props.isBold && 'bold'};
`;

export default AuditTrailRow;
