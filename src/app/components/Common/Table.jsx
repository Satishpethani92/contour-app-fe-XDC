import React from 'react';
import styled, { css } from 'styled-components';

export const StyledTable = styled.table`
  table-layout: fixed;
  width: 100%;
  background-color: white;
  font-size: 14px;
  line-height: normal;
`;

export const StyledTHead = styled.thead`
  font-size: 12px;
  line-height: 1.33;
  color: #858585;
`;

export const StyledTd = styled.td`
  padding: 8px 8px 8px 0;
  text-align: ${props => props.alignRight && 'right'};
  text-align: ${props => props.alignCenter && 'center'};
  vertical-align: middle;
  ${props =>
    props.width &&
    css`
      width: ${props.width}px;
    `}
`;

export const StyledTr = styled.tr`
  height: 55px;
  border-bottom: 1px solid #dde3e8;
  color: #4a4a4a;
  cursor: pointer;

  ${props =>
    props.isActive &&
    css`
      background-color: #eef6fc;
      color: #1a4d82;
    `}

  :hover {
    background-color: #f4f4f4;
  }
`;

export const FlagTd = styled.td`
  width: 34px;
  padding: 22px 12px 0 12px;
  vertical-align: top;
`;

export const Flag = styled.div`
  width: 10px;
  height: 10px;
  border-radius: 5px;
  background-color: #f26363;
`;

export const TableContainer = styled.div`
  min-height: 620px;
`;

export const EmptyRow = styled.div`
  color: #999999;
  text-align: center;

  ${props =>
    props.italic &&
    css`
      font-style: italic;
    `}
`;

export const LoadingBar = styled.div`
  height: 15px;
  width: 90%;
  margin: auto;
  animation-duration: 1.25s;
  animation-fill-mode: forwards;
  animation-iteration-count: infinite;
  animation-name: loading;
  animation-timing-function: linear;
  background: #f6f6f6;
  background: linear-gradient(to right, #f6f6f6 8%, #f0f0f0 18%, #f6f6f6 33%);
  background-size: 800px 104px;
  position: relative;

  @keyframes loading {
    0% {
      background-position: -468px 0;
    }

    100% {
      background-position: 468px 0;
    }
  }
`;

export const TdWithLoading = ({ isLoading, children, ...restProps }) => (
  <StyledTd {...restProps}>{isLoading ? <LoadingBar /> : children}</StyledTd>
);

export const TrWithLoading = ({ isLoading, children, ...restProps }) => (
  <StyledTr {...restProps}>{children}</StyledTr>
);

export const FlagTdWithLoading = ({ isLoading, children }) => (
  <FlagTd>{!isLoading && children}</FlagTd>
);
