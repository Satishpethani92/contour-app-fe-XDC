import { Box } from '@contour/ui-templates/components';
import styled from 'styled-components';

export const StyledFileButtonBox = styled(Box)`
  position: relative;
`;

export const StyledFileButtonInput = styled.input`
  position: absolute;
  width: 0;
  height: 0;
  z-index: -1;
  visibility: hidden;
  opacity: 0;
  border: none;
  &::-moz-focus-inner {
    border: none;
    outline: none;
  }
`;
