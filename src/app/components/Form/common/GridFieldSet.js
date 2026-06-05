import React from 'react';
import styled from 'styled-components';

import { classNames } from '../../../services';
import { GridColumn, GridRow } from '../../Grid';
import FieldSet from '../FieldSet';

import { GridFieldContainer } from './fieldContainers';

const GridFieldSet = props => (
  <FieldSet
    {...props}
    renderRowContainer={GridRow}
    renderFieldContainer={FieldContainer}
  />
);

const FieldContainer = props => {
  const { metaData, errors, highlight, children } = props;

  const containerClassName = classNames({
    'has-error': !!errors,
    'is-highlight': highlight
  });

  return metaData.component ? (
    <StyledGridColumn
      data-testid={props['data-testid']}
      className={containerClassName}
      lg={metaData.col}
      hasError={!!errors}
      highlight={highlight}
    >
      {children}
    </StyledGridColumn>
  ) : (
    <GridColumn
      data-testid={props['data-testid']}
      className={containerClassName}
      lg={metaData.col}
    />
  );
};

const StyledGridColumn = styled(GridFieldContainer)`
  border-bottom: solid 1px #e6e5e5;
`;

export default GridFieldSet;
