import styled, { css } from 'styled-components';

import { fontWeights, colors } from '../Variables';

const ButtonStyle = styled.button`
  font-size: 1rem;
  line-height: 1.5;
  font-weight: ${fontWeights.semiBold};
  border-radius: 4px;
  padding: 12px 24px;
  line-height: 24px;
  &:hover {
    cursor: pointer;
  }
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;

const Button = styled(ButtonStyle)`
  background-color: transparent;
  color: ${props => props.theme.primary_color};

  ${props =>
    props.category === 'primary' &&
    css`
      background-color: ${props.theme.primary_color};
      color: ${props.theme.secondary_color};
    `}

  ${props =>
    props.category === 'link' &&
    css`
      padding: 12px 0px;
    `}

    ${props =>
    props.category === 'secondary' &&
    css`
      border: 1px solid ${colors.graniteGray};
    `}

    ${props =>
    props.category === 'danger' &&
    css`
      background-color: ${colors.persianRed};
      color: ${colors.white};
      &:hover :not([disabled]) {
        background-color: ${colors.redOrange};
      }
      &:focus {
        background-color: ${colors.red};
      }
    `}
`;

export default Button;
