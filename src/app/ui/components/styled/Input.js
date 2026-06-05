import styled, { css } from 'styled-components';

import { colors, screenSizes } from '../Variables';

// Ended up overwriting style `!important` because of the legacy styles inherited.
const TextBox = styled.input`
  color: ${colors.slateGray} !important;
  font-size: 1rem !important;
  display: block;
  border-radius: 4px;
  height: 48px;
  padding: 12px 16px;
  box-shadow: none !important;
  border: 1px solid ${colors.graniteGray} !important;
  background-color: ${colors.fogGray} !important;
  &:focus {
    color: ${colors.slateGray} !important;
    font-size: 1rem !important;
    border: 2px solid
      ${props => (!props.hasError ? props.theme.primary_color : colors.red)} !important;
  }
  ${props =>
    props.hasError &&
    css`
      border: 2px solid ${colors.red} !important;
    `}
  &:disabled {
    border-radius: 4px !important;
    height: 48px !important;
    padding: 12px 16px !important;
    border: 1px solid ${colors.graniteGray} !important;
    background-color: ${colors.fogGray} !important;
  }
  &::placeholder {
    color: ${colors.steelGray} !important;
    font-size: 1rem !important;
  }
`;

export const InputTextLg = styled(TextBox)`
  width: 325px;
  @media only screen and (min-width: ${screenSizes.screenLG}) {
    width: 400px;
  }
  @media only screen and (min-width: ${screenSizes.screenXXL}) {
    width: 528px;
  }
`;
