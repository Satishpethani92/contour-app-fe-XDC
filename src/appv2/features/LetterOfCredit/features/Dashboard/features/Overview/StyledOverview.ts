import styled, { css } from 'styled-components';
import { Anchor, Text } from '@contour/ui-templates/components';

export const StyledOverviewTableCellName = styled(Anchor)`
  text-decoration: underline;
`;

export const StyledOverviewTableActionText = styled(Text)`
  font-weight: bold;
  ${({ theme }) => css`
    color: ${theme.global?.colors?.infoBlue};
  `}
  &:before {
    content: '';
    height: 8px;
    width: 8px;
    border-radius: 50%;
    display: inline-block;
    margin-right: 8px;
    ${({ theme }) => css`
      background-color: ${theme.global?.colors?.infoBlue};
    `}
  }
`;
