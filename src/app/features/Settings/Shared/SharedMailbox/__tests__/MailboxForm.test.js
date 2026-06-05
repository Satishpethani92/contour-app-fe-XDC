import { screen, fireEvent, act } from '@testing-library/react';
import React from 'react';

import TestUtils from '../../../../../utils/TestUtils';
import MailboxForm from '../MailboxForm';

jest.mock('../../../../../../app/services');

describe('MailboxForm', () => {
  it('should render active mailbox info', async () => {
    const props = {
      sharedMailboxDetails: { email: 'email@test.com', status: 'ACTIVE' },
      setRequestType: jest.fn()
    };
    await renderMailboxForm(props);
    expect(screen.queryByTestId('info-banner')).not.toBeInTheDocument();
    expect(screen.getByTestId('form-header')).toHaveTextContent(
      'Shared mailbox'
    );
    expect(screen.getByTestId('action')).toHaveTextContent('Change');
    expect(screen.getByTestId('action')).toBeEnabled();
  });

  it('should render pending creation mailbox', async () => {
    const props = {
      sharedMailboxDetails: {
        email: 'email@test.com',
        status: 'PENDING_CREATION'
      },
      setRequestType: jest.fn()
    };
    await renderMailboxForm(props);
    expect(screen.getByTestId('action')).toHaveTextContent('Add');
    expect(screen.getByTestId('action')).toBeDisabled();
  });

  it('should render pending edit mailbox', async () => {
    const props = {
      sharedMailboxDetails: { email: 'email@test.com', status: 'PENDING_EDIT' },
      setRequestType: jest.fn()
    };
    await renderMailboxForm(props);
    expect(screen.getByTestId('action')).toHaveTextContent('Change');
    expect(screen.getByTestId('action')).toBeDisabled();
  });

  it('should render pending deletion mailbox', async () => {
    const props = {
      sharedMailboxDetails: {
        email: 'email@test.com',
        status: 'PENDING_DELETION'
      },
      setRequestType: jest.fn()
    };
    await renderMailboxForm(props);
    expect(screen.getByTestId('action')).toHaveTextContent('Change');
    expect(screen.getByTestId('action')).toBeDisabled();
  });

  it('should render empty mailbox', async () => {
    const props = {
      sharedMailboxDetails: { email: null, status: null },
      setRequestType: jest.fn()
    };

    await renderMailboxForm(props);
    expect(screen.getByTestId('action')).toHaveTextContent('Add');
    expect(screen.getByTestId('action')).toBeEnabled();
  });

  it('should render mailbox creation form', async () => {
    const props = {
      sharedMailboxDetails: { email: null, status: null },
      setRequestType: jest.fn(),
      isEditing: true
    };
    await renderMailboxForm(props);
    expect(screen.getByTestId('email-label')).toHaveTextContent(
      'Email address'
    );
    expect(screen.getByTestId('email')).toBeInTheDocument();
  });

  it('should render mailbox editing form', async () => {
    const props = {
      sharedMailboxDetails: { email: 'email@test.com', status: 'ACTIVE' },
      setRequestType: jest.fn(),
      isEditing: true,
      requestType: 'edit'
    };
    await renderMailboxForm(props);
    expect(screen.getByTestId('info')).toHaveTextContent('email@test.com');
    expect(screen.getByTestId('email-label')).toHaveTextContent(
      'New email address'
    );
    expect(screen.getByTestId('email')).toBeInTheDocument();
  });

  it('should show error for missing email', async () => {
    const props = {
      sharedMailboxDetails: { email: null, status: null },
      setRequestType: jest.fn(),
      setEmail: jest.fn(),
      isEditing: true,
      validationErrorMessage: 'Enter an email'
    };

    await renderMailboxForm(props);
    expect(screen.queryByRole('button', { name: 'Save' })).toBeInTheDocument();

    await fireEvent.click(screen.queryByRole('button', { name: 'Save' }));
    expect(screen.queryByTestId('field-error')).toHaveTextContent(
      'Enter an email'
    );
  });

  it('should show error for invalid email', async () => {
    const props = {
      sharedMailboxDetails: { email: null, status: null },
      setRequestType: jest.fn(),
      setEmail: jest.fn(),
      isEditing: true,
      validationErrorMessage: 'Enter a valid email'
    };

    await renderMailboxForm(props);
    expect(screen.queryByRole('button', { name: 'Save' })).toBeInTheDocument();

    fireEvent.change(screen.queryByTestId('email'), {
      target: { value: 'email@abc' }
    });
    await fireEvent.click(screen.queryByRole('button', { name: 'Save' }));
    expect(screen.queryByTestId('field-error')).toHaveTextContent(
      'Enter a valid email'
    );
  });

  it('should show delete confirmation modal', async () => {
    const props = {
      sharedMailboxDetails: { email: 'email@test.com', status: 'ACTIVE' },
      setRequestType: jest.fn()
    };
    await renderMailboxForm(props);
    expect(
      screen.queryByRole('button', { name: 'Remove address' })
    ).toBeInTheDocument();
    await fireEvent.click(
      screen.queryByRole('button', { name: 'Remove address' })
    );

    expect(screen.getByTestId('delete-modal')).toBeInTheDocument();
    expect(screen.getByTestId('delete-modal-header')).toBeInTheDocument();
    expect(screen.getByTestId('delete-modal-message')).toBeInTheDocument();
    expect(screen.getByTestId('delete-modal-buttons')).toBeInTheDocument();
  });

  const renderMailboxForm = async props => {
    await act(async () => {
      await TestUtils.renderWithWrapper(undefined, {
        route: '/ui/company/mailbox',
        path: '/ui/company/mailbox'
      })(<MailboxForm {...props} />);
    });
  };
});
