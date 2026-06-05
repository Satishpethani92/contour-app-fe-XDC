import React from 'react';
import styled from 'styled-components';
import {
  Anchor,
  AnchorExtendedProps as ACProps
} from '@contour/ui-templates/components';

export type AnchorProps = ACProps & {
  navigate: () => void;
};

export const StyledAnchor = styled<React.FC<AnchorProps>>(Anchor)`
  ${props =>
    props.underline && `text-decoration: underline; word-break: break-all;`}
`;
