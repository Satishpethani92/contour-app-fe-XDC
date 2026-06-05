import React from 'react';
import styled, { css } from 'styled-components';

const ProgressBar = props => (
  <div className={props.className}>
    <div className="total" />
    <div className="current" />
  </div>
);

export default styled(ProgressBar)`
  width: 100% div {
    height: 4px;
  }
  .total {
    background-color: #dde3e8;
  }
  .current {
    position: relative;
    top: -4px;
    background-color: #57ca85;
    border-radius: 2px;

    ${props =>
      props.percentage >= 0 &&
      props.percentage <= 100 &&
      css`
        width: ${props.percentage}%;
      `}
  }
`;
