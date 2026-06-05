import React from 'react';
import SVG from 'react-inlinesvg';
import { default as ReactModal } from 'react-modal';
import styled from 'styled-components';

const customStyles = {
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    marginRight: '-50%',
    transform: 'translate(-50%, -50%)',
    padding: '0px'
  }
};
if (process.env.NODE_ENV !== 'test') ReactModal.setAppElement('#modal');

const ContainerMd = styled.div`
  min-height: 563px;
  width: 560px;
  border-radius: 4px;
  padding: 48px 32px 32px 32px;
  border-radius: 4px;
`;

const ContainerSm = styled.div`
  min-height: 306px;
  width: 560px;
  border-radius: 4px;
  padding: 48px 32px 32px 32px;
  border-radius: 4px;
`;

const CloseIcon = styled.div`
  margin-top: -1.5rem;
  margin-right: -0.5rem;
  float: right;
  &:hover {
    cursor: pointer;
  }
`;

const Containers = {
  md: ContainerMd,
  sm: ContainerSm
};

const Modal = ({ modalIsOpen, closeModal, children, category }) => {
  let Container = Containers[category];
  return (
    <ReactModal
      isOpen={modalIsOpen}
      onRequestClose={closeModal}
      style={customStyles}
    >
      <Container>
        <CloseIcon data-testid="close-icon" onClick={closeModal}>
          <SVG src="/assets/icons/close.svg" title="CloseIcon" />
        </CloseIcon>
        {children}
      </Container>
    </ReactModal>
  );
};

export default Modal;
