import { render, screen, fireEvent } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import React from 'react';
import { Router } from 'react-router-dom';

import TextWithLink from '../../../components/common/TextWithLink';

describe('Text with link', () => {
  const history = createMemoryHistory();
  const action = jest.fn();
  const theme = {
    primary_color: 'blue'
  };
  history.push = jest.fn();

  beforeEach(() => {
    render(
      <Router history={history}>
        <TextWithLink
          i18nKey="features.Public.text.tryAgainIfNotReceiveEmail"
          to="/ui/login"
          onClick={action}
          theme={theme}
        />
      </Router>
    );
  });

  it('should render text with link correctly', () => {
    expect(screen.getByText('here')).toBeInTheDocument();
    expect(screen.getByText('here')).toHaveStyle(
      'color: blue; text-decoration: underline;'
    );
    expect(screen.getByText('here').parentNode).toHaveTextContent(
      'If you did not receive the email, please try again here.'
    );
  });

  it('should be able to click on the link in the text', () => {
    fireEvent.click(screen.getByText('here'));
    expect(history.push).toBeCalledWith('/ui/login');
    expect(action).toHaveBeenCalled();
  });
});
