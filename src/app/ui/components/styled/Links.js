import { Link as DefaultLink } from 'react-router-dom';
import styled from 'styled-components';

export const Link = styled(DefaultLink)`
  color: ${props => props.theme.primary_color};
  text-decoration: underline;
`;
