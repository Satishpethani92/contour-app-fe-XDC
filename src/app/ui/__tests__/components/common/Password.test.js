import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

import { Password } from '../../../components/common/Password';

describe('Password component', () => {
  it('should be able to click on visibility eye and toggle the visibility options', () => {
    render(<Password dataTestId="input-field" />);
    fireEvent.click(screen.getByTestId('visibility-eye'));
    expect(screen.getByTestId('input-field')).toHaveAttribute('type', '');

    fireEvent.click(screen.getByTestId('visibility-eye'));
    expect(screen.getByTestId('input-field')).toHaveAttribute(
      'type',
      'password'
    );
  });
});
