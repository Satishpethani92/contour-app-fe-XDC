import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

import SearchInput from '../../../../../appv2/ui/components/common/SearchInput';

describe('SearchInput', () => {
  const mockOnChange = jest.fn();
  let textInputArea;
  beforeEach(() => {
    render(
      <SearchInput onChange={mockOnChange} placeholder="search placeholder" />
    );
    textInputArea = screen.getByRole('textbox');
  });
  it('should be rendered', () => {
    expect(screen.getByTestId('SearchInput-form')).toBeInTheDocument();
  });
  it('should show the placeholder', () => {
    expect(screen.getByPlaceholderText(/search placeholder/)).toBeDefined();
  });
  it('should call the onchange method when clicking on search button', () => {
    fireEvent.change(textInputArea, { target: { value: 'corp A' } });
    fireEvent.click(screen.getByTestId('search-submit-button'));
    expect(mockOnChange).toHaveBeenCalled();
  });
  it('should call the onchange method when user press enter', () => {
    fireEvent.change(textInputArea, { target: { value: 'corp A' } });
    fireEvent.keyPress(textInputArea, { key: 'Enter' });
    expect(mockOnChange).toHaveBeenCalled();
  });
});
