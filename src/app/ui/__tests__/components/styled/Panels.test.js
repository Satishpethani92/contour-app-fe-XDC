import { render, screen } from '@testing-library/react';
import React from 'react';

import { Panel } from '../../../components/styled/Panels';

describe('Panel', () => {
  it('should show correct style for panel', () => {
    render(<Panel height="100" width="100" data-testId="panel" />);
    expect(screen.getByTestId('panel')).toHaveStyle(
      'background-color: #FFFFFF; height:100px; width:100px'
    );
  });
});
