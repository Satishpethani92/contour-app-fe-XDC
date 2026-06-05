import styled from 'styled-components';
import { Box } from '@contour/ui-templates/components';

const StyledPanel = styled(Box)`
  /* TODO: fix in ui-components, causing Box to not wrap content height */
  min-height: auto;
`;

export default StyledPanel;
