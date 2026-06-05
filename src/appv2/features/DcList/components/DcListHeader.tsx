import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import styled from 'styled-components';

import { PRODUCT } from '../../../constant/Product';
import { userService } from '../../../../app/services';
import SearchInput from '../../../ui/components/common/SearchInput';
import { setSearchTerm } from '../redux/dcListSlice';
import { useDcListType } from '../hooks';

import DcListPagination from './DcListPagination';
import { debounce } from 'lodash';

const ListHeader = styled.div`
  display: flex;
  justify-content: space-between;
  height: 90px;
  padding: 24px;
`;

const DcListHeader = () => {
  const type = useDcListType();
  const dispatch = useDispatch();
  const [keyword, setKeyword] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    setKeyword('');
    dispatch(setSearchTerm(''));
  }, [dispatch, type]);

  const debouncedDispatch = useMemo(
    () =>
      debounce(search => {
        dispatch(setSearchTerm(search));
      }, 600),
    [dispatch]
  );

  useEffect(() => {
    debouncedDispatch(keyword);
  }, [keyword, debouncedDispatch]);

  const defaultPlaceholder = userService.isBank()
    ? type === PRODUCT.DC_IMPORT
      ? t('common.placeholder.searchReferenceOrApplicant')
      : t('common.placeholder.searchReferenceOrBeneficiary')
    : type === PRODUCT.DC_IMPORT
    ? t('common.placeholder.searchReferenceOrBeneficiary')
    : t('common.placeholder.searchReferenceOrApplicant');

  return (
    <ListHeader>
      <SearchInput
        value={keyword}
        onChange={setKeyword}
        onSubmit={e => e.preventDefault()}
        placeholder={defaultPlaceholder}
      />
      <DcListPagination />
    </ListHeader>
  );
};

export default DcListHeader;
