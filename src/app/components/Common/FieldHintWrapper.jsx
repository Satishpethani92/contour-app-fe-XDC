import React, { useState } from 'react';

import RelativeContainer from './RelativeContainer';

export const FieldHintWrapper = ({ children }) => {
  const [isOpen, toggleHint] = useState(false);

  return <RelativeContainer>{children(isOpen, toggleHint)}</RelativeContainer>;
};

export const withFieldHint = WrappedComponent => {
  return function FieldHintWrapper(props) {
    const [isOpen, toggle] = useState(false);

    return (
      <WrappedComponent
        {...props}
        isFieldHintOpen={isOpen}
        toggleFieldHint={toggle}
      />
    );
  };
};
