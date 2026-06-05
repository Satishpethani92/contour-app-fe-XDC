import { render } from '@testing-library/react';
import React from 'react';

import { InputTextLg } from '../../../components/styled/Input';

describe('Input Text large', () => {
  it('should show the default border color defined and background color', () => {
    const { container } = render(<InputTextLg />);
    expect(container.firstChild).toHaveStyle(
      'border: 1px solid #cfd8dc; background-color: #fafbfb'
    );
  });

  it('should show error border color', () => {
    const { container } = render(<InputTextLg hasError />);
    expect(container.firstChild).toHaveStyle('border: 2px solid #b71c1c;');
  });
});
