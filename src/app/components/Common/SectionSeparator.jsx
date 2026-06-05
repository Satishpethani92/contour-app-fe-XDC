import * as React from 'react';
import styled, { css } from 'styled-components';

export const LABEL_POSITION = {
  LEFT: 'LEFT',
  CENTER: 'CENTER'
};

const SeparatorContainer = styled.div`
  overflow: hidden;
  ${props =>
    props.labelPosition === LABEL_POSITION.CENTER &&
    css`
      text-align: center;
    `}
`;

const Separator = styled.span`
  position: relative;
  display: inline-block;

  ${props =>
    props.labelPosition === LABEL_POSITION.LEFT &&
    css`
      &:after {
        content: '';
        position: absolute !important;
        border-bottom: ${props => props.height || '1px'} solid
          ${props => props.color || '#eeeeee'};
        top: 50%;
        left: 100%;
        width: 5000px;
      }
    `};

  ${props =>
    props.labelPosition === LABEL_POSITION.CENTER &&
    css`
      &:before {
        content: '';
        position: absolute;
        border-bottom: ${props => props.height || '1px'} solid
          ${props => props.color || '#eeeeee'};
        top: 50%;
        right: 100%;
        width: 5000px;
      }

      &:after {
        content: '';
        position: absolute !important;
        border-bottom: ${props => props.height || '1px'} solid
          ${props => props.color || '#eeeeee'};
        top: 50%;
        left: 100%;
        width: 5000px;
      }
    `}
`;

const Line = styled.hr`
  border: 0;
  border-bottom: ${props => props.height || '1px'} solid
    ${props => props.color || '#eeeeee'};
  margin: 0.5em 0;
`;

const SectionSeparator = ({
  children,
  color,
  labelPosition = LABEL_POSITION.CENTER,
  height,
  className
}) => {
  return (
    <SeparatorContainer className={className} labelPosition={labelPosition}>
      {children ? (
        <Separator color={color} labelPosition={labelPosition}>
          {children}
        </Separator>
      ) : (
        <Line height={height} color={color} />
      )}
    </SeparatorContainer>
  );
};

export default SectionSeparator;
