import styled, { css } from 'styled-components';

import { colors } from '../../../../app/ui/components/Variables';

export const StyledContourRef = styled.div`
  color: ${colors.linkColor};
  font-size: 14px;
  line-height: 24px;
  text-decoration: underline;
`;

export const StyledSubStatusText = styled.div`
  font-size: 14px;
  line-height: 21px;
  color: ${colors.ironGray};
  ${(props: { active?: boolean }) =>
    props.active &&
    css`
      color: ${colors.functionalBlue};
      font-weight: bold;
    `}
`;

export const StyledNoStatusText = styled.span`
  &:after {
    content: '--';
  }
`;

export const StyledSubHeaderText = styled.span`
  white-space: nowrap;
  font-size: 12px;
  font-weight: 400;
  color: ${colors.ironGray};
  margin-bottom: none !important;
`;

export const StyledActionDot = styled.span`
  height: 8px;
  width: 8px;
  background-color: ${colors.functionalBlue};
  border-radius: 50%;
  display: inline-block;
  margin-right: 8px;
`;

export const StyledAmount = styled.span`
  text-align: right;
`;

export const StyledDisabledText = styled.span`
  opacity: 0.32;
`;
