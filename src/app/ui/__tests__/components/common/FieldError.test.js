import { render, screen } from '@testing-library/react';
import React from 'react';

import FieldError from '../../../components/common/FieldError';

describe('Validate message component', () => {
  var msgContent = 'Message content here';

  it('should show correct validation message', () => {
    render(<FieldError>{msgContent}</FieldError>);
    expect(screen.getByTestId('field-error')).toHaveTextContent(
      'Message content here'
    );
    expect(screen.getByTestId('field-error')).toHaveStyle('color: #B71C1C;');
  });
});
