import React from 'react';
import SVG from 'react-inlinesvg';
import styled, { css } from 'styled-components';

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages === 0) {
    return null;
  } else {
    let minPage, maxPage;
    switch (currentPage) {
      case 1:
      case 2:
        minPage = 1;
        maxPage = Math.min(5, totalPages);
        break;
      case totalPages - 1:
      case totalPages:
        minPage = Math.max(1, totalPages - 4);
        maxPage = totalPages;
        break;
      default:
        minPage = Math.max(1, currentPage - 2);
        maxPage = Math.min(totalPages, currentPage + 2);
        break;
    }
    const pageArray = range(minPage, maxPage);

    return (
      <Container>
        <Button onClick={() => onPageChange(1)}>
          <SVG src="/assets/svgs/pagination-double-arrow-left.svg" />
        </Button>
        <Button onClick={() => onPageChange(Math.max(1, currentPage - 1))}>
          <SVG src="/assets/svgs/pagination-arrow-left.svg" />
        </Button>

        {pageArray.map(page => (
          <Button
            key={page}
            selected={page === currentPage}
            onClick={() => onPageChange(page)}
          >
            {page}
          </Button>
        ))}

        <Button
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        >
          <SVG src="/assets/svgs/pagination-arrow-right.svg" />
        </Button>
        <Button onClick={() => onPageChange(totalPages)}>
          <SVG src="/assets/svgs/pagination-double-arrow-right.svg" />
        </Button>
      </Container>
    );
  }
};

const range = (start, end) =>
  Array.from({ length: end - start + 1 }, (_, i) => start + i);

const Container = styled.div`
  display: flex;
  color: #858585;
  font-size: 14px;
  line-height: 1.43;
`;

const Button = styled.div`
  padding: 4px 8px;
  margin: 0 8px;
  cursor: pointer;

  ${props =>
    props.selected &&
    css`
      border-radius: 4px;
      background-color: #858585;
      color: #ffffff;
    `}
`;

export default Pagination;
