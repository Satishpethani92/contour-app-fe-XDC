import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import Pagination from '../../../../../components/Common/Pagination';

const PAGE_SIZE = 10;

const AuditTrailPagination = ({
  list,
  totalCount,
  currentPage,
  totalPages,
  setCurrentPage,
  isLoading
}) => {
  const { t } = useTranslation();

  const startCount = (currentPage - 1) * PAGE_SIZE + (list.length > 0 ? 1 : 0);
  const endCount = (currentPage - 1) * PAGE_SIZE + list.length;

  return (
    <Container>
      <CountInfo>
        {!isLoading && (
          <span>
            {t(
              'features.UserManagement.AuditTrail.components.AuditTrailPagination.text.paginationMessage',
              {
                startCount,
                endCount,
                totalCount
              }
            )}
          </span>
        )}
      </CountInfo>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </Container>
  );
};

const Container = styled.div`
  display: flex;
  margin: 32px 24px 40px 24px;
`;

const CountInfo = styled.div`
  padding: 4px 0;
  flex-grow: 1;
  font-size: 14px;
  line-height: 1.43;
  color: #afafaf;
`;

export default AuditTrailPagination;
