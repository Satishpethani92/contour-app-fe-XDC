import { render, screen } from '@testing-library/react';
import React from 'react';

import TextArea from '../../../components/common/Textarea';

describe('TextArea', () => {
  it('should be rendered', () => {
    render(<TextArea label={'Lorem ipsum'} />);

    expect(screen.queryByText('Lorem ipsum')).toBeInTheDocument();
  });

  it('should calculate how many char left', () => {
    render(<TextArea value={'Lorem ipsum dolor sit'} maxCharLimit={100} />);

    expect(screen.queryByText('79')).toBeInTheDocument();
  });

  it('should calculate how many char is exceeding', () => {
    render(<TextArea value={'Lorem ipsum dolor sit'} maxCharLimit={10} />);

    expect(screen.queryByText('-11')).toBeInTheDocument();
  });
});
