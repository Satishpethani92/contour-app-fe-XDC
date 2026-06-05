import React from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import styled, { css } from 'styled-components';
import { Approval_Process_status } from '../constants';

const DetailHeader = ({ title, status, statusLabel, Avatar }) => {
  const isInactive = [
    'DEACTIVATED',
    'ADDED:PENDING',
    'ADDED:REJECTED',
    'REACTIVATED:PENDING',
    'REACTIVATED:REJECTED',
    'PENDING_ONBOARD',
    Approval_Process_status.PendingCreation,
    Approval_Process_status.PendingDeletion
  ].includes(status);

  const { t } = useTranslation();
  return (
    <Header>
      <TitleWrapper>
        <Title>{t(title)}</Title>
        {statusLabel && (
          <CallToAction>
            {isInactive ? (
              <InactiveBubble />
            ) : (
              <SVG src="/assets/svgs/tick-on-solid-circle.svg" />
            )}
            <div>{t(statusLabel)}</div>
          </CallToAction>
        )}
      </TitleWrapper>
      {Avatar}
    </Header>
  );
};

const Header = styled.div`
  height: 160px;
  width: 100%;
  border-radius: 9px 9px 0 0;
  background-color: #002355;
  position: relative;
`;

const TitleWrapper = styled.div`
  position: absolute;
  top: 70px;
  left: 90px;
`;

const Title = styled.div`
  opacity: 0.2;
  font-size: 36px;
  line-height: 42px;
  font-weight: bold;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 700px;
`;

const InactiveBubble = styled.div`
  border-radius: 50%;
  width: 12px;
  height: 12px;
  background-color: #afafaf;
  margin-right: 8px;
`;

const CallToAction = styled.div`
  font-size: 14px;
  font-weight: bold;
  line-height: 1.14;

  color: #afafaf;

  div,
  svg {
    vertical-align: middle;
    display: inline-block;
  }

  svg {
    margin-right: 8px;
  }

  ${props =>
    props.isActiveStatus &&
    css`
      color: white;
    `}
`;

export default DetailHeader;
