import styled, { css } from 'styled-components';

import { colors } from '../Variables';

export const HeaderLg = styled.h1`
  font-size: 2.5rem;
  font-weight: normal;
  line-height: 1.25;
  color: ${colors.slateGray};
`;

export const HeaderMd = styled.h2`
  font-size: 1.875rem;
  font-weight: normal;
  line-height: 1.25;
  color: ${colors.slateGray};
`;

export const TextMd = styled.p`
  font-size: 1rem;
  line-height: 1.5;
  color: ${colors.slateGray};
  ${props =>
    props.fontStyle === 'bold' &&
    css`
      font-weight: 600;
    `}
`;

export const TextSm = styled.p`
  font-size: 0.875rem;
  line-height: 1.5;
  color: ${colors.ironGray};
  ${props =>
    props.type === 'error' &&
    css`
      color: ${colors.red};
    `}
`;
