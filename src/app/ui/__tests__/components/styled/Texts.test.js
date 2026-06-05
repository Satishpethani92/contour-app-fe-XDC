import { render, screen } from '@testing-library/react';
import React from 'react';

import { HeaderLg, TextMd, TextSm } from '../../../components/styled/Texts';

describe('Texts', () => {
  it('should show correct style for header', () => {
    render(<HeaderLg>header</HeaderLg>);
    expect(screen.getByText('header')).toHaveStyle(
      'font-size: 2.5rem; font-weight: normal; line-height: 1.25; color: #263238;'
    );
  });

  it('should show correct style for Medium text', () => {
    render(<TextMd>medium text</TextMd>);
    expect(screen.getByText('medium text')).toHaveStyle(
      'font-size: 1rem; line-height: 1.5; color: #263238'
    );
  });

  it('should show bold style for Medium text', () => {
    render(<TextMd fontStyle="bold">medium text</TextMd>);
    expect(screen.getByText('medium text')).toHaveStyle(
      'font-size: 1rem; font-weight:600; line-height: 1.5; color: #263238'
    );
  });

  it('should show correct style for small text', () => {
    render(<TextSm>small text</TextSm>);
    expect(screen.getByText('small text')).toHaveStyle(
      'font-size: 0.875rem; line-height: 1.5; color: #455A64;'
    );
  });

  it('should show correct style for small error text', () => {
    render(<TextSm type="error">small text</TextSm>);
    expect(screen.getByText('small text')).toHaveStyle(
      'font-size: 0.875rem; line-height: 1.5; color: #B71C1C;'
    );
  });
});
