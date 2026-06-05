import React from 'react';
import {
  renderIntoContainer,
  unmountRoot
} from 'src/app/utils/react18RootManager';

const launchModal = Modal => {
  return new Promise((resolve, reject) => {
    const closeModal = () => unmountRoot(document.getElementById('overlap'));

    renderIntoContainer(
      <div className="overlap-shield">
        <Modal resolve={resolve} reject={reject} closeModal={closeModal} />
      </div>,
      document.getElementById('overlap')
    );
  });
};

const modalService = {
  launchModal
};

export default modalService;
