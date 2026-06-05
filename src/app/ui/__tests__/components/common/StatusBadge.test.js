import { render } from '@testing-library/react';
import React from 'react';

import { colors } from '../../../../ui/components/Variables';
import { StatusBadge } from '../../../components/common/StatusBadge';

describe('StatusBadge', () => {
  const baseProps = { text: 'Ready' };

  it('should render the text', async () => {
    const wrapper = render(<StatusBadge {...baseProps} />);
    const result = await wrapper.findAllByText(baseProps.text);
    expect(result.length).toStrictEqual(1);
  });

  it('should use neutral colors by default', () => {
    const { container } = render(<StatusBadge {...baseProps} />);
    expect(container.firstChild).toHaveStyle({
      background: colors.smokeGray,
      color: colors.ironGray
    });
  });
});
