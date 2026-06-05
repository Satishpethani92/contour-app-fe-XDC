import { render, screen } from '@testing-library/react';
import React from 'react';

import Avatar from '../../../components/common/Avatar';

describe('Avatar', () => {
  it('should be rendered', async () => {
    render(<Avatar name="Emma Watson" />);
    expect(await screen.findByText('EW')).toBeInTheDocument();
  });

  it('should be round if set round truthy', () => {
    render(<Avatar name="Emma Watson" data-testid="avatar" round />);
    const component = screen.queryByTestId('avatar');
    expect(component.firstChild).toHaveStyle('border-radius: 100%');
  });

  it('should not be round if set round falsy', () => {
    render(<Avatar name="Emma Watson" data-testid="avatar" round={false} />);
    const component = screen.queryByTestId('avatar');
    expect(component.firstChild).not.toHaveStyle('border-radius: 100%');
  });

  const shouldAbstractLetters = (name, expected) => {
    it(`should abstract '${expected}' from '${name}'`, async () => {
      render(<Avatar name={name} />);
      expect(await screen.findByText(expected)).toBeInTheDocument();
    });
  };

  shouldAbstractLetters('Adolph', 'A');
  shouldAbstractLetters('Adolph Blaine', 'AB');
  shouldAbstractLetters('Adolph Blaine Charles', 'AC');
  shouldAbstractLetters('Adolph Blaine Charles David', 'AD');
  shouldAbstractLetters('   Adolph', 'A');
  shouldAbstractLetters('Adolph Blaine-Charles', 'AB');
  shouldAbstractLetters('Adolph-Blaine Charles', 'AC');

  it('should always render capital letters', async () => {
    render(<Avatar name="emma watson" />);
    expect(await screen.findByText('EW')).toBeInTheDocument();
  });

  it('can customize initials', async () => {
    const showLastNameInitial = name => {
      const names = name.trim().split(/\s/);
      return names[names.length - 1][0];
    };

    render(
      <Avatar name="Emma Watson" customizeInitials={showLastNameInitial} />
    );
    expect(await screen.findByText('W')).toBeInTheDocument();
  });
});
