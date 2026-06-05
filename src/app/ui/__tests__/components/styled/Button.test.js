import { render } from '@testing-library/react';
import React from 'react';

import Button from '../../../components/styled/Button';

let theme = {
  primary_color: 'blue',
  secondary_color: 'white'
};

describe('Button', () => {
  describe('hould show the correct background and text color', () => {
    it('Primary', () => {
      const { container } = render(<Button theme={theme} category="primary" />);
      expect(container.firstChild).toHaveStyle(
        'color: white; background-color:blue'
      );
    });

    it('Link', () => {
      const { container } = render(<Button theme={theme} category="link" />);
      expect(container.firstChild).toHaveStyle(
        'color: blue; background-color: transparent; padding: 12px 0px'
      );
    });

    it('Secondary', () => {
      const { container } = render(
        <Button theme={theme} category="secondary" />
      );
      expect(container.firstChild).toHaveStyle(
        'color: blue; background-color:transparent; border: 1px solid #CFD8DC'
      );
    });

    it('Danger', () => {
      const { container } = render(<Button category="danger" />);
      expect(container.firstChild).toHaveStyle(
        'color: #ffffff; background-color: #d32f2f'
      );
    });
  });
});
