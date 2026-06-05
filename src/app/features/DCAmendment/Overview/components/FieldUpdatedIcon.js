import React from 'react';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

const FieldUpdatedIcon = () => (
  <Container>
    <SVG src="/assets/svgs/alert.svg" />
  </Container>
);

const Container = styled.span`
  display: inline-block;
  position: relative;
  width: 12px;
  height: 12px;
  border-radius: 6px;
  margin-right: 4px;
  color: white;
  background-color: #f39c12;

  svg {
    position: absolute;
    top: 0;
    left: 0;
    width: 8px;
    height: 8px;
    margin: 2px;
  }
`;

export default FieldUpdatedIcon;
