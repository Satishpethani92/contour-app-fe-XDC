import { render, fireEvent } from '@testing-library/react';
import React from 'react';

import Modal from '../../../components/common/Modal';

describe('Modal', () => {
  it('should be able to close the modal', () => {
    const handleClose = jest.fn();
    const { getByText } = render(
      <Modal modalIsOpen={true} closeModal={handleClose} category="md">
        <button onClick={handleClose}>close</button>
      </Modal>
    );
    fireEvent.click(getByText(/close/));
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
