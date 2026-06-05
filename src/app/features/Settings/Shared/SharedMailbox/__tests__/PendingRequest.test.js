import { screen, fireEvent, render } from '@testing-library/react';
import React from 'react';

import PendingRequest from '../PendingRequest';

jest.mock('../../../../../../app/services');

describe('Pending request page', () => {
  const mockVerifyFn = jest.fn();
  const props = {
    sharedMailboxDetails: {
      email: 'email@test.com',
      status: 'PENDING_CREATION'
    },
    requestType: 'add',
    onVerify: mockVerifyFn
  };

  it('should render the pending request area', () => {
    render(<PendingRequest {...props} />);
    expect(screen.getByTestId('pending-wrapper').className).toBe(
      'pending-area form'
    );
    expect(screen.getByTestId('pending-header').className).toBe('form__item');
    expect(screen.getByTestId('pending-mailbox-info').className).toBe(
      'form__item'
    );
    expect(screen.getByTestId('pending-buttons').className).toBe('form__item');
    expect(screen.getByTestId('pending-approve')).toBeEnabled();
    expect(screen.getByTestId('pending-reject')).toBeEnabled();
  });

  it('should show confirm modal to approve request', async () => {
    render(<PendingRequest {...props} />);
    fireEvent.click(screen.getByTestId('pending-approve'));
    expect(screen.getByTestId('confirm-modal-wrapper').className).toBe('form');
    expect(screen.getByTestId('confirm-modal-header')).toHaveTextContent(
      'Approve request?'
    );
    expect(screen.getByTestId('confirm-modal-message').className).toBe(
      'form__item'
    );
    expect(screen.getByTestId('confirm-modal-buttons').className).toBe(
      'form__item'
    );
    expect(screen.getByTestId('approve')).toBeEnabled();
    expect(screen.queryByTestId('reject')).not.toBeInTheDocument();
  });

  it('should show confirm modal to reject request', () => {
    render(<PendingRequest {...props} />);

    fireEvent.click(screen.getByTestId('pending-reject'));
    expect(screen.getByTestId('confirm-modal-wrapper').className).toBe('form');
    expect(screen.getByTestId('confirm-modal-header')).toHaveTextContent(
      'Reject request?'
    );
    expect(screen.getByTestId('confirm-modal-message').className).toBe(
      'form__item'
    );
    expect(screen.getByTestId('confirm-modal-buttons').className).toBe(
      'form__item'
    );
    expect(screen.getByTestId('reject')).toBeEnabled();
    expect(screen.queryByTestId('approve')).not.toBeInTheDocument();
  });

  it('should confirm to approve request successfully', () => {
    render(<PendingRequest {...props} />);

    fireEvent.click(screen.getByTestId('pending-approve'));
    fireEvent.click(screen.getByTestId('approve'));
    expect(mockVerifyFn).toHaveBeenCalled();
  });

  it('should show edit request', () => {
    props.sharedMailboxDetails = {
      ...props.sharedMailboxDetails,
      newEmail: 'email1@test.com',
      status: 'PENDING_EDIT'
    };
    props.requestType = 'edit';

    render(<PendingRequest {...props} />);

    expect(screen.getByTestId('pending-header')).toHaveTextContent(
      'Request to change shared mailbox'
    );
    expect(screen.getByTestId('pending-mailbox-info')).toHaveTextContent(
      'New email address'
    );
  });
});
