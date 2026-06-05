import styled from 'styled-components';

const FormLink = styled.button`
  margin-top: 24px;
  font-size: 16px;
  font-weight: bold;
  line-height: normal;
  cursor: pointer;
  color: ${props => props.theme.primary_color};
  :hover {
    text-decoration: underline;
  }
`;

export default FormLink;
