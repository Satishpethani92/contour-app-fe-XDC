import React from 'react';
import ReactDOM from 'react-dom';

const launchModal = Modal => {
  return new Promise((resolve, reject) => {
    const closeModal = () =>
      ReactDOM.unmountComponentAtNode(document.getElementById('overlap'));

    ReactDOM.render(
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
