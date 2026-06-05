import styled from 'styled-components';

export const GridRow = styled.div`
  :after {
    clear: both;
    content: '';
    display: block;
  }
`;

export const GridCol = styled.div`
  :after {
    clear: both;
    content: '';
    display: flex;
  }
`;
