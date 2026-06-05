import React from 'react';
import styled from 'styled-components';

const Input = props => {
  const {
    metaData,
    type = 'text',
    value = '',
    disabled,
    className = '',
    id = metaData.name,
    placeholder = metaData.placeholder,
    maxLength = metaData.maxLength,
    spellCheck = !!metaData?.spellCheck,
    onChange
  } = props;

  return (
    <StyledInput
      id={id}
      type={type}
      className={`lc-form-input ${className}`}
      value={value}
      onChange={e => onChange(e.target.value)}
      disabled={disabled}
      placeholder={placeholder}
      maxLength={maxLength}
      spellCheck={spellCheck}
    />
  );
};

const StyledInput = styled.input`
  width: 100%;
`;

export default Input;
