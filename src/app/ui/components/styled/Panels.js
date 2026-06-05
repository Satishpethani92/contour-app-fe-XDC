import styled from 'styled-components';

import { colors } from '../Variables';

export const Panel = styled.div`
    background-color: ${colors.white};
    width: ${props => props?.width}px;
    height: ${props => props?.height}px;
}`;
