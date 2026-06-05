import React, { useState } from 'react';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import Input from './Input';

const Password = props => {
  const [isMasked, setIsMasked] = useState(true);
  const { type, ...rest } = props;
  const toggleMask = e => {
    e.preventDefault();
    setIsMasked(isMasked => !isMasked);
  };

  return (
    <div>
      <Input type={isMasked ? 'password' : 'text'} {...rest} />
      <IconContainer onClick={toggleMask}>
        {isMasked ? (
          <SVG src="/assets/svgs/eye.svg" />
        ) : (
          <SVG src="/assets/svgs/eye-disabled.svg" />
        )}
      </IconContainer>
    </div>
  );
};

const IconContainer = styled.div`
  position: absolute;
  top: 30px;
  right: 20px;
`;

export default Password;
