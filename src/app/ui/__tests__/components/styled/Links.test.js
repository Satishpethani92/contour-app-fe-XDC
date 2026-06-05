import { render, screen, fireEvent } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import React from 'react';
import { Router } from 'react-router-dom';

import { Link } from '../../../components/styled/Links';

describe('Links', () => {
  const history = createMemoryHistory();
  it('should show correct style of link', () => {
    const theme = {
      primary_color: 'green'
    };
    history.push = jest.fn();

    render(
      <Router history={history}>
        <Link to="/destination" theme={theme}>
          link
        </Link>
      </Router>
    );
    expect(screen.getByText('link')).toHaveStyle(
      'color: green; text-decoration: underline;'
    );

    fireEvent.click(screen.getByText('link'));
    expect(history.push).toHaveBeenCalledWith('/destination');
  });
});
