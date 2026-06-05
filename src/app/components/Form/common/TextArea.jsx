import React from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import styled from 'styled-components';

const TextArea = props => {
  const {
    metaData,
    value = '',
    disabled,
    className = '',
    id = metaData?.name,
    minRows = metaData?.minRows || 3,
    maxRows = metaData?.maxRows,
    maxLength,
    spellCheck = !!metaData?.spellCheck,
    onChange
  } = props;

  return (
    <StyledTextArea
      id={id}
      className={`lc-form-input ${className}`}
      value={value}
      onChange={e => onChange(e.target.value)}
      disabled={disabled}
      minRows={minRows}
      maxRows={maxRows}
      maxLength={maxLength}
      spellCheck={spellCheck}
    />
  );
};

const StyledTextArea = styled(TextareaAutosize)`
  width: 100%;
`;

export default TextArea;
