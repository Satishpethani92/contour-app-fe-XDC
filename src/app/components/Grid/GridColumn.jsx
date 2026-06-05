import React from 'react';
import styled from 'styled-components';

const calculateWidth = colSpan => (colSpan / 12) * 100;
export const calculateGutter = gutterWidth => gutterWidth / 2;

const GridColumnElement = styled.div`
  display: inline-block;
  vertical-align: top;
  float: left;
  box-sizing: border-box;
  padding: ${props =>
    props.disableGutter
      ? '0px'
      : `${calculateGutter(props.verticalGutter)}px ${calculateGutter(
          props.horizontalGutter
        )}px`};
  width: ${props => calculateWidth(props.lg)}%;
  margin-left: ${props => calculateWidth(props.lgOffset)}%;
`;

export const GridColumn = props => {
  return <GridColumnElement {...props} />;
};

GridColumn.defaultProps = {
  lg: 12,
  lgOffset: 0,
  md: 12,
  mdOffset: 0,
  dl: 12,
  dlOffset: 0,
  sm: 12,
  smOffset: 0,
  xs: 12,
  xsOffset: 0,
  verticalGutter: 32,
  horizontalGutter: 48,
  disableGutter: false
};
