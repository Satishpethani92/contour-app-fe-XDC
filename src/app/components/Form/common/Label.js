import styled, { css } from 'styled-components';

const Label = styled.label`
  display: block;
  font-size: 12px;
  font-weight: 400;
  margin-bottom: 5px;
  line-height: 1.14;
  color: ${props => props.color || '#757575'};

  ${props =>
    props.isHidden &&
    css`
      display: none;
    `}
`;

export default Label;
