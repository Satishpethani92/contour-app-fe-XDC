import { nameParser } from 'Pipes';
import React from 'react';
import { useTranslation } from 'react-i18next';
import styled, { css } from 'styled-components';

import Select from '../../../../../components/Common/Select';
import { GridRow } from '../../../../../components/Grid';
import { GridColumn } from '../../../../../components/Grid/GridColumn';

export const Card = styled.div`
  width: 100%;
  border-radius: 7px;
  box-shadow: 0 0 5px 0 #d5d5d5;
  margin: 16px 0;
`;

export const CardTitle = styled.div`
  padding: 10px 16px;
  font-size: 16px;
  font-weight: 500;
  color: #4a4a4a;
  border-radius: 7px;
  box-shadow: inset 0 -2px 0 0 #dddddd;
  cursor: pointer;
`;

export const FieldTitle = styled.div`
  font-size: 12px;
  line-height: 16px;
  color: #858585;
  margin-bottom: 4px;
`;

export const FieldData = styled.div`
  margin-top: 8px;
  font-size: 14px;
  color: #4a4a4a;
  ${props =>
    props.disableMarginTop &&
    css`
      margin-top: 0;
    `}

  ${props =>
    props.isPlaceholder &&
    css`
      font-style: italic;
      color: #d7d7d7;
    `}
`;

export const StyledGridRow = styled(GridRow)`
  padding: 0 8px;
  box-shadow: inset 0 -2px 0 0 #eeeeee;
  background-color: #ffffff;
`;

export const Button = styled.button`
  padding: 14px 32px;
  border-radius: 6px;
  font-size: 16px;
  box-shadow: 0 0 5px 1px rgba(0, 0, 0, 0.2);
  /* background-color: #569c5a; */
  color: #ffffff;
`;

export const StyledSelect = styled(Select)`
  ${props =>
    !props.disabled &&
    css`
      .react-select__control {
        border-radius: 3px;
        border-color: #858585 !important;
      }
    `}

  .react-select__placeholder {
    color: grey;
  }
`;

export const StyledInput = styled.input`
  width: 100%;
  height: 40px;
  padding: 0 10px;
  border-radius: 3px;
  border: solid 1px #858585;
`;

export const BankRow = ({
  bankRoleLabel,
  bankName,
  bankAddress,
  disableAddress,
  onAddressChange,
  disableRef,
  bankRef,
  onBankRefChange,
  'data-testid': dataTestId
}) => {
  const { t } = useTranslation();
  const addressTitle = t('common.label.roleAddress', { role: bankRoleLabel });
  const dcReferenceTitle = t('common.label.roleDcReference', {
    role: bankRoleLabel
  });
  return (
    <StyledGridRow data-testid={dataTestId}>
      <GridColumn lg={4}>
        <FieldTitle>{bankRoleLabel}</FieldTitle>
        <FieldData data-testid={'BankRow_name'}>
          {nameParser.beautify(bankName)}
        </FieldData>
      </GridColumn>
      {disableAddress === false ? (
        <GridColumn lg={4}>
          <FieldTitle>{addressTitle}</FieldTitle>
          <StyledInput
            value={bankAddress}
            onChange={onAddressChange}
            data-testid={'BankRow_address'}
          />
        </GridColumn>
      ) : (
        <GridColumn lg={4}>
          <FieldTitle>{addressTitle}</FieldTitle>
          <FieldData data-testid={'BankRow_address'}>{bankAddress}</FieldData>
        </GridColumn>
      )}
      {disableRef === false ? (
        <GridColumn lg={4}>
          <FieldTitle>{dcReferenceTitle}</FieldTitle>
          <StyledInput
            value={bankRef}
            onChange={onBankRefChange}
            data-testid={'BankRow_dcReference'}
            maxLength={16}
          />
        </GridColumn>
      ) : (
        <GridColumn lg={4}>
          <FieldTitle>{dcReferenceTitle}</FieldTitle>
          <FieldData data-testid={'BankRow_dcReference'}>{bankRef}</FieldData>
        </GridColumn>
      )}
    </StyledGridRow>
  );
};
