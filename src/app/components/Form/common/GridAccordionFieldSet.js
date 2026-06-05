import React from 'react';
import styled from 'styled-components';

import { classNames } from '../../../services';
import Accordion from '../../Common/Accordion';
import { GridRow } from '../../Grid';
import FieldSet from '../FieldSet';

import { GridFieldContainer } from './fieldContainers';

const GridAccordionFieldSet = props => (
  <FieldSet
    {...props}
    renderRowContainer={StyledGridRow}
    renderFieldContainer={FieldContainer}
    renderFieldSetContainer={Accordion}
  />
);

const FieldContainer = props => {
  const { metaData, errors, highlight, children } = props;

  const containerClassName = classNames({
    'has-error': !!errors,
    'is-highlight': highlight
  });

  return (
    <GridFieldContainer
      data-testid={props['data-testid']}
      className={containerClassName}
      lg={metaData.col}
      hasError={!!errors}
      highlight={highlight}
    >
      {children}
    </GridFieldContainer>
  );
};

const StyledGridRow = styled(GridRow)`
  border-bottom: solid 1px #e6e5e5;
`;

export default GridAccordionFieldSet;
