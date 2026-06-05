import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import Select from '../../../../components/Common/Select';
import { FILTER_AMENDMENTS_OPTION } from '../../../../constant/DCAmendment';
import { USER_ROLE } from '../../../../../appv2/constant/User';
import { userService } from '../../../../services';
import LocAmendUtils from '../../../../utils/dcAmendment/LocAmendUtils';
import { HeaderContainer } from '../../Elements';

const amendmentOptionToI18nKeyMap = option => {
  switch (option) {
    case FILTER_AMENDMENTS_OPTION.ALL_ADVISED:
      return 'features.DCAmendment.Overview.components.AmendmentReviewHeader.label.viewAllAdvisedAmendments';
    case FILTER_AMENDMENTS_OPTION.ADVISED_WITH_CONFIRMATION:
      return 'features.DCAmendment.Overview.components.AmendmentReviewHeader.label.viewAllAdvisedAmendmentsWithConfirmation';
    case FILTER_AMENDMENTS_OPTION.ADVISED_WITHOUT_CONFIRMATION:
      return 'features.DCAmendment.Overview.components.AmendmentReviewHeader.label.viewAllAdvisedAmendmentsWithoutConfirmation';
  }
};

const AmendmentReviewHeader = ({
  dcAmendmentMap,
  amendmentFilter,
  onAmendmentFilterChange,
  onListAmendments
}) => {
  const { t } = useTranslation();
  const hasBeenConfirmingBank = LocAmendUtils.hasBeenInRole(
    userService.getIdentity(),
    USER_ROLE.confirmingBank
  )(LocAmendUtils.convertLocAmendMapToList(dcAmendmentMap));
  const options = [
    FILTER_AMENDMENTS_OPTION.ALL_ADVISED,
    FILTER_AMENDMENTS_OPTION.ADVISED_WITH_CONFIRMATION,
    FILTER_AMENDMENTS_OPTION.ADVISED_WITHOUT_CONFIRMATION
  ].map(it => ({
    value: it,
    label: t(amendmentOptionToI18nKeyMap(it))
  }));

  return (
    <HeaderContainer>
      {hasBeenConfirmingBank && (
        <StyledSelect
          className="lc-form-input"
          options={options}
          value={amendmentFilter}
          onChange={onAmendmentFilterChange}
          isClearable={false}
        />
      )}
      <div className="vt-btn is-small is-primary" onClick={onListAmendments}>
        {t(
          'features.DCAmendment.Overview.components.AmendmentReviewHeader.label.backToOverview'
        )}
      </div>
    </HeaderContainer>
  );
};

const StyledSelect = styled(Select)`
  width: 400px;
  margin-right: 16px;
`;

export default AmendmentReviewHeader;
