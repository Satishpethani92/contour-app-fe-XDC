import React from 'react';
import { get } from 'lodash';
import { nameParser } from 'Pipes';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import styled, { css } from 'styled-components';

import { GridColumn, GridRow } from '../../../components/Grid';

import { Title, TitleWrapper } from './Elements';

const RecentDCWrapper = styled.div`
  margin: 0 16px;
`;

const StyledGridRow = styled(GridRow)`
  border-bottom: 1px solid #dde3e8;
`;

const RecentDCData = styled.div`
  font-size: 16px;
  color: #4a4a4a;
  ${props =>
    props.textAlignRight &&
    css`
      text-align: right;
    `}
`;

const SubHeader = styled.div`
  font-size: 12px;
  color: #858585;
`;

const RecentDCRow = ({ dc }) => {
  const parties = get(dc, '_data.props.parties');
  const beneficiary = parties ? nameParser.beautify(parties.beneficiary) : '';
  const issuingBank = parties ? nameParser.beautify(parties.issuer) : '';
  const dcAmount = get(dc, '_data.props.amount');
  const [amount, currency] = dcAmount ? dcAmount.split(' ') : ['', ''];
  const date = get(dc, '_data.props.applicationDate')
    ? get(dc, '_data.props.applicationDate').replace(/-/g, '/')
    : '';

  return (
    <Link to={`/ui/requests/create/lc?dc=${get(dc, '_data.linearId.id')}`}>
      <StyledGridRow>
        <GridColumn lg={3}>
          <RecentDCData>{beneficiary}</RecentDCData>
        </GridColumn>
        <GridColumn lg={3}>
          <RecentDCData>{issuingBank}</RecentDCData>
        </GridColumn>
        <GridColumn lg={3}>
          <RecentDCData>{date}</RecentDCData>
        </GridColumn>
        <GridColumn lg={3} style={{ textAlign: 'right' }}>
          <RecentDCData>{`${currency} ${amount}`}</RecentDCData>
        </GridColumn>
      </StyledGridRow>
    </Link>
  );
};

const RecentDCTable = ({ recentDCs }) => {
  const { t } = useTranslation();
  return Array.isArray(recentDCs) && recentDCs.length > 0 ? (
    <>
      <TitleWrapper>
        <Title>
          {t('features.DCApplication.ApplicantCreateDCMainPage.label.recents')}
        </Title>
      </TitleWrapper>
      <RecentDCWrapper>
        <GridRow>
          <GridColumn lg={3}>
            <SubHeader>{t('common.label.beneficiary')}</SubHeader>
          </GridColumn>
          <GridColumn lg={3}>
            <SubHeader>{t('common.label.issuingBank')}</SubHeader>
          </GridColumn>
          <GridColumn lg={3}>
            <SubHeader>{t('common.label.createdDate')}</SubHeader>
          </GridColumn>
          <GridColumn lg={3} style={{ textAlign: 'right' }}>
            <SubHeader>{t('common.label.amount')}</SubHeader>
          </GridColumn>
        </GridRow>
        {recentDCs.map((dc, index) => (
          <RecentDCRow dc={dc} key={index} />
        ))}
      </RecentDCWrapper>
    </>
  ) : null;
};

export default RecentDCTable;
