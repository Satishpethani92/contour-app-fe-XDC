import SVG from 'react-inlinesvg';
import styled from 'styled-components';

export const Header = styled.h1`
  font-size: 21px;
  padding: 24px 0px 20px;
`;

export const Container = styled.div`
  padding-left: 76px;
  padding-right: 76px;
  display: flex;
  flex-direction: column;
`;

export const SVGIcon = styled(SVG)`
  margin-right: 8px;
`;

export const ButtonContainer = styled.div`
  display: flex;
  flex-direction: row-reverse;
  justify-content: flex-start;
  margin-top: 100px;

  > button {
    font-size: 12px;
    margin-left: 32px;
  }
`;

export const Body = styled.div`
  background-color: white;
  box-shadow: 0 0 5px 1px rgba(0, 0, 0, 0.05);
  border-radius: 0px 0px 9px 9px;
`;
