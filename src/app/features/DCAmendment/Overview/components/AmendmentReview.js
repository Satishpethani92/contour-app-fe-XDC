import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import Card from '../../../../components/Common/Card';
import { FILTER_AMENDMENTS_OPTION } from '../../../../constant/DCAmendment';

import AmendmentReviewForm from './AmendmentReviewForm';
import AmendmentReviewHeader from './AmendmentReviewHeader';

const reviewHeaderToI18nKeyMap = amendmentFilter => {
  switch (amendmentFilter) {
    case FILTER_AMENDMENTS_OPTION.ISSUED:
      return 'features.DCAmendment.Overview.components.AmendmentListHeader.label.reviewIssuedAmendments';
    case FILTER_AMENDMENTS_OPTION.ALL_ADVISED:
    case FILTER_AMENDMENTS_OPTION.ADVISED_WITH_CONFIRMATION:
    case FILTER_AMENDMENTS_OPTION.ADVISED_WITHOUT_CONFIRMATION:
      return 'features.DCAmendment.Overview.components.AmendmentListHeader.label.reviewAdvisedAmendments';
    case FILTER_AMENDMENTS_OPTION.ACCEPTED:
      return 'features.DCAmendment.Overview.components.AmendmentListHeader.label.reviewAcceptedAmendments';
  }
};

const AmendmentReview = ({
  locApp,
  locData,
  dcAmendmentMap,
  amendmentFilter,
  onAmendmentFilterChange,
  onListAmendments
}) => {
  const { t } = useTranslation();

  return (
    <Card>
      <AmendmentReviewHeader
        dcAmendmentMap={dcAmendmentMap}
        amendmentFilter={amendmentFilter}
        onAmendmentFilterChange={onAmendmentFilterChange}
        onListAmendments={onListAmendments}
      />
      <Container>
        <AmendmentReviewForm
          locApp={locApp}
          locData={locData}
          dcAmendmentMap={dcAmendmentMap}
          amendmentFilter={amendmentFilter}
          formHeader={t(reviewHeaderToI18nKeyMap(amendmentFilter))} // TODO: remove t
        />
      </Container>
    </Card>
  );
};

const Container = styled.div`
  padding: 0 16px 16px 16px;
`;

export default AmendmentReview;
