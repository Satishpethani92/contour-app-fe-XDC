import { fireEvent, render } from '@testing-library/react';
import React from 'react';

import Toggle from './Toggle';

xdescribe('Toggle', () => {
  it('should render components of react-switch', () => {
    const el = render(<Toggle checked={true} onChange={jest.fn()} />);

    const Component = el.queryByTestId('toggle');
    expect(Component).toBeInTheDocument();
    expect(Component.querySelector('.react-switch-bg')).toBeInTheDocument();
    expect(Component.querySelector('.react-switch-handle')).toBeInTheDocument();
    expect(el.getByRole('switch')).toBeEnabled();
  });

  it('should show checked text indicator if toggle it checked', () => {
    const el = render(<Toggle checked={true} onChange={jest.fn()} />);

    expect(el.queryByTestId('toggle')).toHaveTextContent('On');
    expect(
      el.queryByTestId('toggle').querySelector('.react-switch-handle')
    ).toHaveStyle({
      transform: 'translateX(25px)'
    });
  });

  it('should show unchecked text indicator if toggle it unchecked', () => {
    const el = render(<Toggle checked={false} onChange={jest.fn()} />);

    expect(el.queryByTestId('toggle')).toHaveTextContent('Off');
    expect(
      el.queryByTestId('toggle').querySelector('.react-switch-handle')
    ).toHaveStyle({
      transform: 'translateX(1px)'
    });
  });

  it('should disable toggle', () => {
    const el = render(
      <Toggle checked={true} disabled={true} onChange={jest.fn()} />
    );

    expect(el.getByRole('switch')).toBeDisabled();
  });

  it('should enable toggle', () => {
    const el = render(
      <Toggle checked={true} disabled={false} onChange={jest.fn()} />
    );

    expect(el.getByRole('switch')).toBeEnabled();
  });

  it('should call onChange if toggle is clicked', () => {
    const onChange = jest.fn();
    const el = render(<Toggle checked={true} onChange={onChange} />);

    expect(onChange).toHaveBeenCalledTimes(0);

    fireEvent.click(el.getByRole('switch'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('should hide switch but still show text label if prop hideSwitch is true', () => {
    const el = render(
      <Toggle checked={true} hideSwitch={true} onChange={jest.fn()} />
    );

    const Component = el.queryByTestId('toggle');
    expect(Component).toHaveTextContent('On');
    expect(Component.querySelector('.react-switch-bg')).not.toBeInTheDocument();
    expect(
      Component.querySelector('.react-switch-handle')
    ).not.toBeInTheDocument();
  });
});
