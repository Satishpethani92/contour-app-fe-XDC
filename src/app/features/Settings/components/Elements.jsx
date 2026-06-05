import React from 'react';
import styled, { css } from 'styled-components';

import SearchInput from '../../../components/Common/SearchInput';
import DefaultSectionSeparator from '../../../components/Common/SectionSeparator';
import Tab from '../../../components/Common/Tab';
import { GridColumn, GridRow } from '../../../components/Grid';
import withCompanySettingsColorTheme from '../CompanySettings/components/withCompanySettingsColorTheme';

export const Title = styled.div`
  height: 24px;
  font-size: 21px;
  font-weight: bold;
  color: #4a4a4a;
  margin-bottom: 32px;
`;

export const SectionSeparator = () => (
  <DefaultSectionSeparator color="#e4e8eb" height="2px" />
);

export const Section = styled.div`
  padding: 40px 40px 32px 32px;
`;

export const SectionImportExportDC = styled.div`
  padding: 40px 40px 32px 32px;
`;

export const Container = styled.div`
  margin-top: 8px;
`;

export const FieldTitle = styled.div`
  font-size: 12px;
  line-height: 16px;
  color: #858585;
  margin-bottom: 4px;
`;

export const FieldDescription = styled(FieldTitle)`
  font-size: 10px;
  line-height: 12px;
`;

export const FieldData = styled.div`
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  color: #4a4a4a;
  margin-top: 8px;
  word-break: break-all;
`;

export const CompanyProfileFieldData = styled(FieldData)`
  margin-top: 0;
`;

export const Row = styled.div`
  display: flex;
  margin: 24px 0;

  .vt-col {
    margin-right: 32px;
  }
`;

export const StyledInput = styled.input`
  width: 100%;
  height: 36px;
  padding: 8px 16px;
  border-radius: 3px;
  border: solid 1px #eeeeee;
  font-size: 14px;
  color: #4a4a4a;
  line-height: 20px;
  margin: 8px 16px 0 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  ${props =>
    props.shouldHighlight &&
    css`
      border: solid 1px #f26363 !important;
    `}
`;

export const ButtonWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  padding: 40px 90px;
`;

export const Arrow = styled.div`
  width: 10px;
  height: 10px;
  border-top: 1px solid #4a4a4a;
  border-right: 1px solid #4a4a4a;
  transform: rotate(45deg);
`;

export const CompanySettingsTab = withCompanySettingsColorTheme(Tab);

export const FunctionHeader = styled.div`
  margin: 16px 0;
  display: flex;
  justify-content: center;
`;

export const StyledSearchInput = styled(SearchInput)`
  flex-basis: 400px;
  padding: 0 16px;
  border-radius: 8px;
  height: 32px;
  background-color: #f8f8f8;
`;

export const StyledGridColumn = styled(GridColumn)`
  padding: 16px 8px 16px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;
export const StyledGridColumnPage = styled(GridColumn)`
  padding: 2px 2px 2px 0;
  white-space: 'normal';
  overflow: 'visible';
  text-overflow: 'clip';
`;

export const StyledGridRow = styled(GridRow)`
  padding: 0 90px;
  border-left: solid 4px transparent;

  &:hover {
    background-color: ${props => props.hoverHighlight && '#f4f4f4'};
  }

  ${props =>
    props.shouldHighlight &&
    css`
      border-left: solid 4px #ff6400;
      font-weight: bold;
    `};

  ${props =>
    props.shouldInGrey &&
    css`
      background-color: #f5f5f5;
      color: #afafaf;
    `}
`;

export const ListHeader = styled(StyledGridRow)`
  display: flex;
  color: #858585;
  border-left: solid 4px transparent;
`;

export const ListRow = styled.div`
  display: block;
  width: 100%;
  position: relative;
  box-shadow: inset 0 -1px 0 0 #dde3e8;
  cursor: pointer;
  color: #4a4a4a;
`;
