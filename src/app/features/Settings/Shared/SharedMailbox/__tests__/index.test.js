import { screen, fireEvent, act } from '@testing-library/react';
import React from 'react';

import { httpService } from '../../../../../../app/services/index';
import TestUtils from '../../../../../utils/TestUtils';
import SharedMailbox from '../index';

jest.mock('../../../../../../app/services');

describe('Shared mailbox page', () => {
  beforeEach(async () => {
    await act(async () => {
      await TestUtils.renderWithWrapper(undefined, {
        route: '/ui/company/mailbox',
        path: '/ui/company/mailbox'
      })(<SharedMailbox />);
    });
  });

  it('should render the container', () => {
    expect(screen.getByTestId('shared-mailbox-container').className).toBe(
      'main-global-admin'
    );
    expect(screen.getByTestId('shared-mailbox-header').className).toBe(
      'main-global-admin__header'
    );
    expect(screen.getByTestId('shared-mailbox-content').className).toBe(
      'shared-mailbox'
    );
    expect(screen.getByTestId('shared-maibox-main').className).toBe(
      'shared-mailbox__main'
    );
    expect(screen.getByTestId('shared-maibox-description').className).toBe(
      'shared-mailbox__description'
    );
    expect(screen.getByTestId('form-card').className).toBe(
      'shared-mailbox__main is-card'
    );
    expect(screen.getByTestId('description-card').className).toBe(
      'shared-mailbox__description is-card'
    );
  });

  it('should render email info data', () => {
    expect(screen.queryByTestId('form-header')).toBeInTheDocument();
    expect(screen.queryByTestId('field-error')).not.toBeInTheDocument();
    expect(screen.queryByTestId('info')).toBeInTheDocument();
  });

  it('should show mailbox form', async () => {
    fireEvent.click(screen.queryByTestId('action'));
    await act(async () => {
      await expect(screen.queryByTestId('email')).toHaveValue('');
      await expect(screen.queryByTestId('action-buttons')).toBeInTheDocument();
      await expect(screen.queryByTestId('action')).toHaveTextContent('Cancel');
    });
  });

  it('should show error for missing email', async () => {
    fireEvent.click(screen.queryByTestId('action'));
    fireEvent.click(screen.queryByRole('button', { name: 'Save' }));
    await act(async () => {
      await expect(screen.queryByTestId('field-error')).toHaveTextContent(
        'Enter an email'
      );
    });
  });

  it('should show error for invalid email', async () => {
    fireEvent.click(screen.queryByTestId('action'));
    fireEvent.change(screen.queryByTestId('email'), {
      target: { value: 'email@abc' }
    });
    fireEvent.click(screen.queryByRole('button', { name: 'Save' }));
    await act(async () => {
      await expect(screen.queryByTestId('field-error')).toHaveTextContent(
        'Enter a valid email address'
      );
    });
  });

  it('should add shared mailbox success', async () => {
    fireEvent.click(screen.queryByTestId('action'));
    fireEvent.change(screen.queryByTestId('email'), {
      target: { value: 'email@abc.com' }
    });
    fireEvent.click(screen.queryByRole('button', { name: 'Save' }));
    await act(async () => {
      const mockFn =
        await httpService.requestCreateSharedMailbox.mockImplementation(() =>
          Promise.resolve({
            email: 'email@abc.com',
            status: 'PENDING_CREATION'
          })
        );
      await expect(mockFn).toHaveBeenCalled();
    });
  });
});
