import React from 'react';
import SVG from 'react-inlinesvg';
import styled, { css } from 'styled-components';

export const ModalContainer = styled.div`
  width: ${props => props.width || '480px'};
  color: #4a4a4a;
  padding: 32px 40px;
  background: white;
  border-radius: 12px;
`;

export const Header = styled.div`
  margin-bottom: 24px;
`;

export const HeaderItem = styled.span`
  vertical-align: middle;
  padding-right: 8px;
  font-size: 18px;
  color: #4a4a4a;
  font-weight: bold;
  display: inline-block;
`;

export const Content = styled.div`
  margin: 18px 0 32px;
  color: #4a4a4a;
  font-size: 12px;
`;

export const ButtonWrapper = styled.div`
  margin-top: 32px;
`;

export const Button = styled.button`
  float: right;
  margin-left: 24px;
  padding: 12px 16px;
  min-width: 124px;
  border-radius: 6px;
  font-weight: bold;
  font-size: 14px;
`;

export const CancelButton = styled(Button)`
  box-shadow: initial;
  background-color: #ffffff;
  min-width: 0px;
  color: ${props => props.theme.primary_color};
`;

export const FieldTitle = styled.div`
  margin-bottom: 4px;
  font-size: 12px;
  color: #858585;
`;

export const StyledInput = styled.input`
  margin-bottom: 16px;
  padding: 0 8px;
  width: 100%;
  height: 40px;
  border-radius: 3px;
  border: solid 1px #858585;
  background-color: #ffffff;
`;

export const Checkbox = styled.input`
  margin: 0 10px 0 0;
  height: 16px;
  width: 16px;

  &:focus {
    outline: none !important;
    box-shadow: none !important;
    border: none;
  }
`;

export const CheckboxLabel = styled.span`
  margin-bottom: 4px;
  font-size: 14px;
  color: #858585;
`;

export const ErrorMessageWrapper = styled.div`
  margin: 24px 0 16px;
`;

export const ErrorMessageItem = styled.span`
  color: #ff565d;
  vertical-align: middle;
  padding-right: 8px;
  font-size: 14px;
`;

const AlertSVG = props => {
  return <SVG src="/assets/images/icons/alert.svg" {...props} />;
};

export const AlertIcon = styled(AlertSVG)`
  ${props =>
    props.size &&
    css`
      height: ${props.size}px;
      width: ${props.size}px;
    `}

  ${props =>
    props.color &&
    css`
      path {
        fill: ${props.color};
      }
    `}
`;

export const Description = styled.div`
  font-size: 12px;
  line-height: 20px;
  color: #4a4a4a;
`;
