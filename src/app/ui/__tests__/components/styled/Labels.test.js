import { render } from '@testing-library/react';
import React from 'react';

import { LabelMd } from '../../../components/styled/Labels';

describe('LabelMed', () => {
  it('should show the right font size and color', () => {
    const { container } = render(<LabelMd />);
    expect(container.firstChild).toHaveStyle(
      'color: #455A64; margin-bottom: 12px;font-size: 14px;font-weight: 600;'
    );
  });
});
