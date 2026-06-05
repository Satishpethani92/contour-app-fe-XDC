import React from 'react';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import { TextSm } from '../styled/Texts';

const FieldError = ({ children, ...props }) => {
  const dataTestId = props['data-testid'] || 'field-error';

  return (
    <TextSm
      type="error"
      {...props}
      className="is-flex"
      data-testid={dataTestId}
    >
      <SVG src={'/assets/icons/error-filled.svg'} />
      <FieldErrorContent data-testid="field-error-message">
        {children}
      </FieldErrorContent>
    </TextSm>
  );
};

const FieldErrorContent = styled.span`
  margin-left: 10px;
`;

export default FieldError;
