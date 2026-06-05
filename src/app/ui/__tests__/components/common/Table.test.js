import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

import Table from '../../../components/common/Table';

const columns = [
  {
    Header: 'Col1',
    accessor: 'col1',
    disableSortBy: true,
    minWidth: 500
  },
  {
    Header: 'Col2',
    accessor: 'col2'
  }
];
const data = [
  {
    col1: 'some name some names',
    col2: 'Active'
  }
];

describe('Table', () => {
  beforeEach(() => {
    render(<Table {...{ columns }} {...{ data }} />);
  });
  it('should render the table', () => {
    expect(screen.getByRole('table')).toBeDefined();
  });
  it('should be able to sort desc', () => {
    fireEvent.click(screen.getByText('Col2'));
    expect(screen.getByAltText('arrow-down').src).toContain(
      '/assets/images/icons/arrow-down.png'
    );
  });
  it('should be able to sort asc', () => {
    fireEvent.click(screen.getByText('Col2'));
    fireEvent.click(screen.getByText('Col2'));
    expect(screen.getByAltText('arrow-up').src).toContain(
      '/assets/images/icons/arrow-up.png'
    );
  });
});
