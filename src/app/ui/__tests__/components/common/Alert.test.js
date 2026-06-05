import { render } from '@testing-library/react';
import React from 'react';

import { colors } from '../../../../ui/components/Variables';
import { Alert } from '../../../components/common/Alert';

describe('Message banner', () => {
  var msgContent = 'Message content here';

  it('should show correct message and default banner', () => {
    const { container } = render(<Alert content={msgContent} />);
    expect(container.firstChild).toHaveTextContent('Message content here');
    expect(container.firstChild).toHaveStyle({ background: colors.lightRed });
  });

  it('should show error banner correctly', () => {
    const { container } = render(<Alert content={msgContent} type="error" />);
    expect(container.firstChild).toHaveStyle({ background: colors.lightRed });
  });

  it('should show default banner correctly', () => {
    const { container } = render(<Alert content={msgContent} type="test" />);
    expect(container.firstChild).toHaveStyle({ background: colors.lightRed });
  });

  it('should show success banner correctly', () => {
    const { container } = render(<Alert content={msgContent} type="success" />);
    expect(container.firstChild).toHaveStyle({ background: colors.lightGreen });
  });

  it('should show warning banner correctly', () => {
    const { container } = render(<Alert content={msgContent} type="warning" />);
    expect(container.firstChild).toHaveStyle({ background: colors.lightAmber });
  });

  it('should show info banner correctly', () => {
    const { container } = render(<Alert content={msgContent} type="info" />);
    expect(container.firstChild).toHaveStyle({ background: colors.lightBlue });
  });
});
