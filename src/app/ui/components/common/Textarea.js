import React, { useEffect, useState } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import styled, { css } from 'styled-components';

import { colors } from '../Variables';

const Wrapper = styled.div``;

const Label = styled.div`
  color: ${colors.ironGray};
  font-size: 14px;
  line-height: 21px;
  margin-bottom: 8px;
  font-weight: 600;
`;

const InputWrapper = styled.div`
  background: ${colors.fogGray};
  border: 1px solid ${colors.graniteGray};
  box-sizing: border-box;
  border-radius: 4px;
  padding: 12px 16px;

  :focus-within {
    border: 2px solid ${colors.linkColor};
    box-shadow: none;
  }

  ${props =>
    !props.disabled &&
    css`
      :hover {
        box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.08);
      }
    `}
`;

const StyledTextArea = styled(TextareaAutosize)`
  width: 100%;
  resize: none;
  background-color: ${colors.fogGray};
  font-size: 16px;
  line-height: 24px;

  border: none;

  ${props =>
    props.disabled &&
    css`
      border: none !important;
    `}
  :focus {
    border: none;
    box-shadow: none;
  }
  ::placeholder {
    color: ${colors.steelGray};
  }
`;

const MaxCharLimit = styled.div`
  font-size: 14px;
  line-height: 21px;
  text-align: right;
  font-weight: 600;
  color: ${props => (props.isError ? colors.red : colors.linkColor)};
`;

const Hint = styled.div`
  margin-top: 8px;
  font-size: 14px;
  line-height: 21px;
  color: ${colors.ironGray};
`;

const TextArea = ({
  label,
  placeholder,
  hint,
  value = '',
  onValueChange,
  disabled,
  maxCharLimit = 0,
  ...restProps
}) => {
  const [remainingChar, setRemainingChar] = useState(maxCharLimit);
  useEffect(() => {
    setRemainingChar(maxCharLimit - value.length);
  }, [value, maxCharLimit]);

  return (
    <Wrapper {...restProps}>
      {label && <Label>{label}</Label>}
      <InputWrapper disabled={disabled}>
        <StyledTextArea
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={onValueChange}
        />
        {maxCharLimit > 0 && !disabled && (
          <MaxCharLimit isError={remainingChar < 0}>
            {remainingChar}
          </MaxCharLimit>
        )}
      </InputWrapper>
      {hint && <Hint>{hint}</Hint>}
    </Wrapper>
  );
};

export default TextArea;
