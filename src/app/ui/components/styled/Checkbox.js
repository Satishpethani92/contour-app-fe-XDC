import React from 'react';
import styled from 'styled-components';

import { colors } from '../Variables';

export const Checkbox = ({ ...props }) => (
  <StyledCheckbox {...props} type="checkbox" />
);

const StyledCheckbox = styled.input`
  appearance: none;

  height: 24px;
  width: 24px;
  background-color: ${colors.fogGray};
  border-width: ${props => (props.hasError ? '2px' : '1px')};
  border-style: solid;
  border-color: ${props => (props.hasError ? colors.red : colors.graniteGray)};
  box-sizing: border-box;
  border-radius: 4px !important;
  padding: 8px;

  display: inline-block;
  position: relative;

  &:focus {
    outline: none;
    border-color: ${props =>
      props.hasError ? colors.red : colors.graniteGray} !important;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08) !important;
  }

  &:hover {
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
  }

  &[disabled] {
    opacity: 0.32;
    background-color: ${colors.fogGray} !important;
    border-width: ${props => (props.hasError ? '2px' : '1px')} !important;
    border-style: solid !important;
    border-color: ${props =>
      props.hasError ? colors.red : colors.graniteGray} !important;
  }

  &:checked {
    border-color: ${props =>
      props.hasError ? colors.red : colors.linkColor} !important;
    background-color: ${colors.linkColor} !important;
    background-image: url('/assets/svgs/checkbox-tick.svg');
    background-repeat: no-repeat;
    background-position: ${props => (props.hasError ? '3px 4px' : '4px 5px')};
    color: #ffffff;
  }
`;
