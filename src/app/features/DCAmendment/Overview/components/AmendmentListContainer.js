/* eslint-disable react-hooks/exhaustive-deps */

import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import Card from '../../../../components/Common/Card';
import LoaderWithError from '../../../../components/Common/LoaderWithError';
import { formHeaderService } from '../../../../services';
import useOriginalLoc from '../../hooks/useOriginalLoc';

import AmendmentList from './AmendmentList';
import AmendmentListHeader from './AmendmentListHeader';

const AmendmentListContainer = ({
  locApp,
  dcAmendmentMap,
  amendmentFilter,
  onViewDCAmendmentDetail,
  onViewOriginalDCDetail,
  onReviewAmendments
}) => {
  const { t, i18n } = useTranslation();
  const { isLoading, error, originalLoc } = useOriginalLoc(locApp);

  useEffect(() => {
    formHeaderService.setTitle(t('common.label.overview'));
  }, [i18n.language]);

  return (
    <StyledCard>
      <AmendmentListHeader
        amendmentFilter={amendmentFilter}
        onReviewAmendments={onReviewAmendments}
      />
      <LoaderWithError isLoading={isLoading} error={error}>
        <AmendmentList
          locApp={locApp}
          originalLoc={originalLoc}
          dcAmendmentMap={dcAmendmentMap}
          onViewDCAmendmentDetail={onViewDCAmendmentDetail}
          onViewOriginalDCDetail={onViewOriginalDCDetail}
        />
      </LoaderWithError>
    </StyledCard>
  );
};

const StyledCard = styled(Card)`
  padding-bottom: 32px;
`;

export default AmendmentListContainer;
