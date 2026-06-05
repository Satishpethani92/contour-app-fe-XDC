import styled, { css } from 'styled-components';

const Button = styled.button`
  cursor: pointer;
  border: none;
  outline: none;
  color: ${props => props.secondaryColor || props.theme.secondary_color};
  background-color: ${props => props.primaryColor || props.theme.primary_color};
  border-radius: 4px;
  padding: 12px 16px;
  font-size: 14px;
  min-width: 120px;
  font-weight: 900;
  margin-left: 24px;

  svg,
  span {
    vertical-align: middle;
  }

  svg {
    margin-right: 8px;
    width: 16px;
    height: 16px;
  }

  :disabled {
    cursor: not-allowed;
    background-color: #afafaf;
  }

  ${props =>
    props.smallText &&
    css`
      font-size: 12px;
    `}

  ${props =>
    props.secondary &&
    css`
      background-color: transparent;
      color: ${props => props.primaryColor || props.theme.primary_color};

      :disabled {
        background-color: transparent;
        color: #afafaf;
      }
    `}
`;

export default Button;
