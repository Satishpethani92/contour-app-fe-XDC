import React, { useState } from 'react';
import styled from 'styled-components';

import Card from '../../../../components/Common/Card';
import { usePromise } from '../../../../hooks/usePromise';
import { httpService } from '../../../../services';

import AuditTrailHeader from './components/AuditTrailHeader';
import AuditTrailPagination from './components/AuditTrailPagination';
import AuditTrailTable from './components/AuditTrailTable';
import { buildAuditTrailQueryParams, initialQueryParamsForm } from './utils';

const AuditTrail = () => {
  const [{ isLoading, error, data = {} }, runFetch] = usePromise(
    fetchAuditTrail(1)
  );
  const { totalElements = 0, totalPages = 1, content = [] } = data;
  const [currentPage, setCurrentPage] = useState(1);
  const [queryParams, setQueryParams] = useState(initialQueryParamsForm);
  const [searchTerm, setSearchTerm] = useState('');

  const handleRefresh = () =>
    runFetch(fetchAuditTrail(currentPage, queryParams, searchTerm));

  const handleSearch = (queryParamsInput, searchTermInput, page = 1) => {
    setCurrentPage(page);
    setQueryParams(queryParamsInput);
    setSearchTerm(searchTermInput);
    runFetch(fetchAuditTrail(page, queryParamsInput, searchTermInput));
  };

  return (
    <>
      <ListContainer>
        <AuditTrailHeader
          queryParams={queryParams}
          searchTerm={searchTerm}
          onSearch={handleSearch}
        />
        <AuditTrailTable
          isLoading={isLoading}
          list={content}
          error={error}
          handleRefresh={handleRefresh}
        />
      </ListContainer>
      <AuditTrailPagination
        setCurrentPage={page => handleSearch(queryParams, searchTerm, page)}
        isLoading={isLoading}
        currentPage={currentPage}
        list={content}
        totalCount={totalElements}
        totalPages={totalPages}
      />
    </>
  );
};

const fetchAuditTrail = (currentPage, queryParams, searchTerm) => () => {
  return httpService.listAuditTrail(
    currentPage,
    buildAuditTrailQueryParams(queryParams),
    searchTerm
  );
};

const ListContainer = styled(Card)`
  padding-bottom: 32px;
`;

export default AuditTrail;
