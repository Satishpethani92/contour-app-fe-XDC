import React from 'react';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import { colors } from '../Variables';

const Pagination = ({
  pageSize,
  currentPage,
  totalPages,
  totalElements,
  onPrevious,
  onNext
}) => {
  let fromCount = 0;
  let toCount = 0;
  if (totalElements > 0) {
    fromCount = pageSize * (currentPage - 1) + 1;
    toCount =
      currentPage === totalPages
        ? totalElements
        : pageSize * (currentPage - 1) + pageSize;
  }

  return (
    <Container>
      <div>
        {fromCount}-{toCount} of {totalElements}
      </div>
      {totalPages > 1 && (
        <>
          <StyledButton
            aria-label="previous"
            disabled={currentPage === 1}
            onClick={onPrevious}
          >
            <SVG src="/assets/icons/chevron-left.svg" />
          </StyledButton>
          <StyledButton
            aria-label="next"
            disabled={currentPage === totalPages}
            onClick={onNext}
          >
            <SVG src="/assets/icons/chevron-right.svg" />
          </StyledButton>
        </>
      )}
    </Container>
  );
};

const Container = styled.div`
  display: flex;
  align-items: center;
  color: ${colors.ironGray};
  font-size: 14px;
  line-height: 24px;
`;

const StyledButton = styled.button`
  background: none;
  border: none;
  outline: none;
  height: 24px;
  margin-left: 16px;
  color: ${colors.steelGray};

  &:disabled {
    opacity: 50%;
  }
`;

export default Pagination;
