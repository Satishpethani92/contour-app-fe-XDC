import styled, { css } from 'styled-components';
import { Menu as Mn, normalizeColor } from '@contour/ui-templates/components';

// TODO: move to One lib
const Menu = styled(Mn)<{ active?: boolean }>`
  ${({ active, theme }) => [
    active
      ? css`
          border-color: ${normalizeColor('brand', theme)};
        `
      : null,
    css`
      border-radius: ${theme.global?.borderSize?.xlarge};
    `
  ]}
`;

export default Menu;
