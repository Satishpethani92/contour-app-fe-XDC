import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

import Select from '../../../components/common/Select';

describe('Select', () => {
  const mockedOnChange = jest.fn();
  var mySelectComponent;
  beforeEach(() => {
    render(
      <Select
        options={[
          { value: 'HKD', label: 'Hong Kong Dollar' },
          { value: 'USD', label: 'United State Dollar' },
          { value: 'INR', label: 'Indian Rupee' }
        ]}
        value={{ value: 'HKD', label: 'Hong Kong Dollar' }}
        data-testid="select"
        aria-label="currency"
        placeholder="Select the currency"
        onChange={mockedOnChange}
      />
    );
    mySelectComponent = screen.queryByTestId('select');
  });

  it('should be rendered', () => {
    expect(mySelectComponent).toBeInTheDocument();
    expect(
      mySelectComponent.querySelector('.react-select__control')
    ).toBeInTheDocument();
    expect(
      mySelectComponent.querySelector('.react-select__value-container')
    ).toBeInTheDocument();
    expect(
      mySelectComponent.querySelector('.react-select__indicators')
    ).toBeInTheDocument();
    expect(
      mySelectComponent.querySelector('.react-select__menu')
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText('icon')).toBeDefined();
  });

  it('should show selected option', () => {
    expect(
      screen
        .queryByTestId('select')
        .querySelector('.react-select__single-value')
    ).toHaveTextContent('Hong Kong Dollar');
  });

  it('should be able to select the items from drop down', async () => {
    expect(mockedOnChange).toHaveBeenCalledTimes(0);

    fireEvent.keyDown(mySelectComponent.firstChild, { key: 'ArrowDown' });
    await screen.findByText('Indian Rupee');
    fireEvent.click(screen.getByText('Indian Rupee'));
    expect(mockedOnChange).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(mySelectComponent.firstChild, { key: 'ArrowDown' });
    await screen.findByText('United State Dollar');
    fireEvent.click(screen.getByText('United State Dollar'));
    expect(mockedOnChange).toHaveBeenCalledTimes(2);

    expect(mockedOnChange).toHaveBeenCalledWith(
      expect.objectContaining({ label: 'United State Dollar', value: 'USD' }),
      expect.objectContaining({ action: 'select-option' })
    );
    expect(mockedOnChange).toHaveBeenCalledWith(
      expect.objectContaining({ label: 'Indian Rupee', value: 'INR' }),
      expect.objectContaining({ action: 'select-option' })
    );
  });
});
describe('Select-Disabled', () => {
  it('should not render the drop down arrow icon', () => {
    render(
      <Select
        options={[
          { value: 'HKD', label: 'Hong Kong Dollar' },
          { value: 'USD', label: 'United State Dollar' },
          { value: 'INR', label: 'Indian Rupee' }
        ]}
        value={{ value: 'HKD', label: 'Hong Kong Dollar' }}
        data-testid="select"
        aria-label="currency"
        placeholder="Select the currency"
        disabled
      />
    );
    expect(screen.queryByText('icon')).toBeNull();
  });
});
