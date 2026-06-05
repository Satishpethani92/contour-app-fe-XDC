import React, { useState } from 'react';

import { FILTER_AMENDMENTS_OPTION } from '../../../constant/DCAmendment';
import { USER_ROLE } from '../../../../appv2/constant/User';
import { userService } from '../../../services';
import AmendmentListContainer from './components/AmendmentListContainer';
import AmendmentReview from './components/AmendmentReview';
import { locAppOriginalProps } from '../../../../appv2/utils/api/locApplicationState';
import { currentRoleFromLcParties } from 'src/appv2/utils/api/utils';

const DCAmendmentOverviewRoute = ({
  dcAmendmentMap,
  locApp,
  locData,
  onViewDCAmendmentDetail,
  onViewOriginalDCDetail
}) => {
  const [currentView, setCurrentView] = useState(VIEW.AMENDMENT_LIST);
  const role = currentRoleFromLcParties(
    userService.getIdentity(),
    locAppOriginalProps(locApp)?.parties
  );

  const [amendmentFilter, setAmendmentFilter] = useState(() =>
    getAmendmentFilter(role)
  );

  return (
    <>
      {currentView === VIEW.AMENDMENT_LIST && (
        <AmendmentListContainer
          locApp={locApp}
          dcAmendmentMap={dcAmendmentMap}
          amendmentFilter={amendmentFilter}
          onViewDCAmendmentDetail={onViewDCAmendmentDetail}
          onViewOriginalDCDetail={onViewOriginalDCDetail}
          onReviewAmendments={() => setCurrentView(VIEW.AMENDMENT_REVIEW)}
        />
      )}
      {currentView === VIEW.AMENDMENT_REVIEW && (
        <AmendmentReview
          locApp={locApp}
          locData={locData}
          dcAmendmentMap={dcAmendmentMap}
          amendmentFilter={amendmentFilter}
          onAmendmentFilterChange={setAmendmentFilter}
          onListAmendments={() => setCurrentView(VIEW.AMENDMENT_LIST)}
        />
      )}
    </>
  );
};

const VIEW = {
  AMENDMENT_LIST: 'AMENDMENT_LIST',
  AMENDMENT_REVIEW: 'AMENDMENT_REVIEW'
};

/**
 * only applicant, beneficiary and issuing bank matter.
 * assume the party is a bank on advising side if the role is null or something else
 * @param role
 * @returns {string}
 */
const getAmendmentFilter = role => {
  switch (role) {
    case USER_ROLE.beneficiary:
      return FILTER_AMENDMENTS_OPTION.ACCEPTED;
    case USER_ROLE.applicant:
    case USER_ROLE.issuingBank:
      return FILTER_AMENDMENTS_OPTION.ISSUED;
    default:
      return FILTER_AMENDMENTS_OPTION.ALL_ADVISED;
  }
};

export default DCAmendmentOverviewRoute;
