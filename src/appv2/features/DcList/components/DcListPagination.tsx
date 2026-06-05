import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import Pagination from '../../../../app/ui/components/common/Pagination';
import { DcListState, setCurrentPage } from '../redux/dcListSlice';

const PAGE_SIZE = 20;

type DcListPaginationState = {
  currentPage: number;
  isLoading: boolean;
  dcList: DcListState;
};

const DcListPagination = () => {
  const { currentPage, isLoading } =
    useSelector((state: DcListPaginationState) => state.dcList) || {};
  const dispatch = useDispatch();

  const { dcTotalCount } =
    useSelector((state: DcListPaginationState) => ({
      dcTotalCount: state.dcList.totalCount
    })) || {};
  if (!isLoading)
    return (
      <Pagination
        pageSize={PAGE_SIZE}
        totalElements={dcTotalCount}
        currentPage={currentPage}
        totalPages={Math.ceil(dcTotalCount / PAGE_SIZE)}
        onPrevious={() => dispatch(setCurrentPage(currentPage - 1))}
        onNext={() => dispatch(setCurrentPage(currentPage + 1))}
      />
    );
  else return null;
};

export default DcListPagination;
