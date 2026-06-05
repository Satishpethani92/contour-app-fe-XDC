import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

import Pagination from '../../../components/common/Pagination';

describe('Pagination', () => {
  it('should render for single page', () => {
    render(
      <Pagination
        pageSize={10}
        currentPage={1}
        totalPages={1}
        totalElements={6}
        onPrevious={jest.fn()}
        onNext={jest.fn()}
      />
    );

    expect(screen.getByText('1-6 of 6')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'previous' })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'next' })
    ).not.toBeInTheDocument();
  });

  it('should render for empty page', () => {
    render(
      <Pagination
        pageSize={10}
        currentPage={1}
        totalPages={1}
        totalElements={0}
        onPrevious={jest.fn()}
        onNext={jest.fn()}
      />
    );

    expect(screen.getByText('0-0 of 0')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'previous' })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'next' })
    ).not.toBeInTheDocument();
  });

  it('should render for first page', () => {
    render(
      <Pagination
        pageSize={10}
        currentPage={1}
        totalPages={6}
        totalElements={57}
        onPrevious={jest.fn()}
        onNext={jest.fn()}
      />
    );

    expect(screen.getByText('1-10 of 57')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'next' })).toBeEnabled();
  });

  it('should render for middle page', () => {
    render(
      <Pagination
        pageSize={10}
        currentPage={3}
        totalPages={6}
        totalElements={57}
        onPrevious={jest.fn()}
        onNext={jest.fn()}
      />
    );

    expect(screen.getByText('21-30 of 57')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'previous' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'next' })).toBeEnabled();
  });

  it('should render for last page', () => {
    render(
      <Pagination
        pageSize={10}
        currentPage={6}
        totalPages={6}
        totalElements={57}
        onPrevious={jest.fn()}
        onNext={jest.fn()}
      />
    );

    expect(screen.getByText('51-57 of 57')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'previous' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'next' })).toBeDisabled();
  });

  it('should call onPrevious', () => {
    const mockOnPrevious = jest.fn();
    render(
      <Pagination
        pageSize={10}
        currentPage={3}
        totalPages={6}
        totalElements={57}
        onPrevious={mockOnPrevious}
        onNext={jest.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'previous' }));
    expect(mockOnPrevious).toBeCalledTimes(1);
  });

  it('should call onNext', () => {
    const mockOnNext = jest.fn();
    render(
      <Pagination
        pageSize={10}
        currentPage={3}
        totalPages={6}
        totalElements={57}
        onPrevious={jest.fn()}
        onNext={mockOnNext}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'next' }));
    expect(mockOnNext).toBeCalledTimes(1);
  });
});
