import React from 'react';

import { classNames } from '../../../services';
import FieldSet from '../FieldSet';

import { SimpleFieldContainer } from './fieldContainers';

const SimpleFieldSet = props => (
  <FieldSet
    {...props}
    renderRowContainer={RowComponent}
    renderFieldContainer={FieldContainer}
  />
);

const RowComponent = ({ children }) => (
  <div className="lc-form-row">{children}</div>
);

const FieldContainer = props => {
  const { metaData, errors, highlight, children } = props;

  const containerClassName = classNames({
    'vt-col': true,
    [`is-${metaData.col}`]: true,
    'has-error': !!errors,
    'is-highlight': highlight
  });

  return (
    <SimpleFieldContainer
      data-testid={props['data-testid']}
      className={containerClassName}
      hasError={!!errors}
      highlight={highlight}
    >
      {children}
    </SimpleFieldContainer>
  );
};

export default SimpleFieldSet;
