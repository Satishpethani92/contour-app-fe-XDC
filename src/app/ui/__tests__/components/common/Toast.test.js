import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { act } from 'react-dom/test-utils';
import { toast } from 'react-toastify';

import {
  ToastContainer,
  Toast as ToastComponent
} from '../../../components/common/Toast';
import { triggerAnimationEnd } from '../helpers';

describe('Toast', () => {
  jest.useFakeTimers();

  beforeEach(() => {
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
      callback(1);
      return 1;
    });
  });

  afterEach(() => {
    window.requestAnimationFrame.mockRestore();
  });

  it('can show up', async () => {
    render(<ToastContainer />);

    act(() => {
      toast(<ToastComponent data-testid="toast">Hello world!</ToastComponent>);
      jest.runAllTimers();
    });

    expect(await screen.findByText('Hello world!')).toBeInTheDocument();
    triggerAnimationEnd(screen.getByText('Hello world!'));
  });

  it('limit toasts at one time', async () => {
    render(<ToastContainer limit={2} />);

    act(() => {
      toast(<ToastComponent>first</ToastComponent>);
      toast(<ToastComponent>second</ToastComponent>);
      toast(<ToastComponent>third</ToastComponent>);
      jest.runAllTimers();
    });
    expect(await screen.findByText('first')).toBeInTheDocument();
    expect(await screen.findByText('second')).toBeInTheDocument();
    expect(screen.queryByText('third')).not.toBeInTheDocument();
  });

  it('can close Toast by clicking', () => {
    render(<ToastContainer />);

    act(() => {
      toast('Hello world!');
      jest.runAllTimers();
    });

    expect(screen.getByText('Hello world!')).not.toBe(null);

    act(() => {
      fireEvent.click(screen.getByLabelText('close'));
      jest.runAllTimers();
      triggerAnimationEnd(screen.getByText('Hello world!'));
    });

    expect(screen.queryByText('Hello world!')).toBe(null);
  });
});
