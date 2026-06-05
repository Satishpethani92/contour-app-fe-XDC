import React from 'react';
import { useTranslation } from 'react-i18next';

import { FILTER_AMENDMENTS_OPTION } from '../../../../constant/DCAmendment';
import { HeaderContainer } from '../../Elements';

const viewButtonToI18nKeyMap = amendmentFilter => {
  switch (amendmentFilter) {
    case FILTER_AMENDMENTS_OPTION.ISSUED:
      return 'features.DCAmendment.Overview.components.AmendmentListHeader.label.viewIssuedAmendments';
    case FILTER_AMENDMENTS_OPTION.ALL_ADVISED:
    case FILTER_AMENDMENTS_OPTION.ADVISED_WITH_CONFIRMATION:
    case FILTER_AMENDMENTS_OPTION.ADVISED_WITHOUT_CONFIRMATION:
      return 'features.DCAmendment.Overview.components.AmendmentListHeader.label.viewAdvisedAmendments';
    case FILTER_AMENDMENTS_OPTION.ACCEPTED:
      return 'features.DCAmendment.Overview.components.AmendmentListHeader.label.viewAcceptedAmendments';
  }
};

const AmendmentListHeader = ({ amendmentFilter, onReviewAmendments }) => {
  const { t } = useTranslation();
  return (
    <HeaderContainer>
      <div className="vt-btn is-small is-primary" onClick={onReviewAmendments}>
        {t(viewButtonToI18nKeyMap(amendmentFilter))}
      </div>
    </HeaderContainer>
  );
};

export default AmendmentListHeader;
