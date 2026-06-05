import React from 'react';
import styled from 'styled-components';

import { colors, fontWeights } from '../Variables';

// Allowing easier future modification (eg. icon decoration, different types, etc.)
export const StatusBadge = styled(({ text, className, ...props }) => (
  <div {...props} className={className}>
    <span>{text}</span>
  </div>
))`
  box-sizing: border-box;
  border-radius: 4px;
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  padding: 2px 4px;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 12px;
  font-weight: ${props => fontWeights.regular};
  line-height: 18px;
  background: ${props => colors.smokeGray};
  color: ${props => colors.ironGray};
`;

export default StatusBadge;
