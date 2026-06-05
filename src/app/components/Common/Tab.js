import styled, { css } from 'styled-components';

const Tab = styled.div`
  width: 150px;
  font-size: 14px;
  line-height: 16px;
  text-align: center;
  color: #4a4a4a;
  display: inline-block;
  padding-bottom: 8px;
  cursor: pointer;
  margin: 5px 10px;

  ${props =>
    props.isSelected &&
    css`
      font-weight: 500;
      border-bottom-style: solid;
      border-bottom-width: 2px;
      border-bottom-color: ${props =>
        props.primaryColor || props.theme.primary_color};
    `}
`;

export default Tab;
