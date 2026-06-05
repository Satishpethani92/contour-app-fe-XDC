import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

import CreatableSelect from '../../../components/common/CreatableSelect';

describe('CreatableSelect', () => {
  let inputEl;
  const value = ['value1'];
  const mockOnChange = jest.fn(() => {});
  const mockInputChange = jest.fn(() => {});
  const mockKeydown = jest.fn(e => {
    switch (e.key) {
      case 'Enter':
      case 'Tab':
      case ',':
        value.push(e.target.value);
    }
  });

  let props = {
    placeholder: 'Placeholder text',
    value,
    inputValue: 'value',
    onChange: mockOnChange,
    onInputChange: mockInputChange,
    onKeyDown: mockKeydown,
    'aria-label': 'creatable-select'
  };
  beforeEach(() => {
    render(<CreatableSelect {...props} />);
    inputEl = screen.getByLabelText('creatable-select');
  });
  it('should be rendered', () => {
    expect(inputEl).toBeInTheDocument();
  });

  it('should not add new value with other event key', () => {
    fireEvent.change(inputEl, { target: { value: 'new value' } });
    fireEvent.keyDown(inputEl, { key: 'Alt', code: 'Alt' });

    expect(mockKeydown).toHaveBeenCalled();
    expect(value.length).toBe(1);
  });

  it('should add new value with Enter', () => {
    fireEvent.change(inputEl, { target: { value: 'new value 1' } });
    expect(mockInputChange).toHaveBeenCalled();

    fireEvent.keyDown(inputEl, { key: 'Enter', code: 'Enter' });

    expect(mockKeydown).toHaveBeenCalled();
    expect(value.length).toBe(2);
  });

  it('should add new value with comma', () => {
    fireEvent.change(inputEl, { target: { value: 'new value 2' } });
    expect(mockInputChange).toHaveBeenCalled();

    fireEvent.keyDown(inputEl, { key: ',', code: 'Comma' });
    expect(mockKeydown).toHaveBeenCalled();
    expect(value.length).toBe(3);
  });

  it('should add new value with Tab', () => {
    fireEvent.change(inputEl, { target: { value: 'new value 3' } });
    expect(mockInputChange).toHaveBeenCalled();

    fireEvent.keyDown(inputEl, { key: 'Tab', code: 'Tab' });

    expect(mockKeydown).toHaveBeenCalled();
    expect(value.length).toBe(4);
  });

  it('should call the onchange method when keydown event triggers with `input value`', () => {
    delete props.onKeyDown;
    props.value = [];
    props = { ...props, 'aria-label': 'creatable-select-text' };
    const { getByLabelText } = render(<CreatableSelect {...props} />);
    const inputEl = getByLabelText('creatable-select-text');

    fireEvent.change(inputEl, { target: { value: 'new value 3' } });
    expect(mockInputChange).toHaveBeenCalled();

    fireEvent.keyDown(inputEl, { key: 'Tab', code: 'Tab' });
    expect(mockOnChange).toHaveBeenCalled();
    //reset label
    props = { ...props, 'aria-label': 'creatable-select' };
  });

  it('should not call the onchange method when keydown event triggers with no `input value`', () => {
    props.inputValue = null;
    props = { ...props, 'aria-label': 'creatable-select-text' };
    const { getByLabelText } = render(<CreatableSelect {...props} />);
    const inputEl = getByLabelText('creatable-select-text');

    fireEvent.change(inputEl, { target: { value: 'new value 3' } });
    expect(mockInputChange).toHaveBeenCalled();

    fireEvent.keyDown(inputEl, { key: 'Tab', code: 'Tab' });
    expect(mockOnChange).not.toHaveBeenCalled();
  });
});
