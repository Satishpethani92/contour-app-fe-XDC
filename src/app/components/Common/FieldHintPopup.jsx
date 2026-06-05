import React from 'react';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

const FieldHintPopup = ({ fieldName, toggleFieldHint, children }) => {
  return (
    <Container id={`FieldHint_${fieldName}`}>
      <CloseIcon
        src="/assets/svgs/close.svg"
        onClick={() => toggleFieldHint && toggleFieldHint(false)}
        className="icon ion-close"
        data-testid="close"
      />
      {children}
    </Container>
  );
};

const Container = styled.div`
  position: absolute;
  right: 0;
  width: 100%;
  min-width: 300px;
  padding: 16px 20px;
  margin-top: 2px;
  border-left: 8px solid #f7a753;
  border-radius: 10px;
  box-shadow: 0 1px 17px -1px rgba(247, 167, 83, 0.67);
  background-color: #fff9ea;
  z-index: 9;
  font-size: 14px;
`;

const CloseIcon = styled(SVG)`
  position: absolute;
  top: 8px;
  right: 8px;
  width: 12px;
  cursor: pointer;
  color: #858585;
`;

export default FieldHintPopup;
