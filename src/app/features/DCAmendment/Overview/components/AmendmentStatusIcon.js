import React from 'react';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import {
  DC_AMENDMENT_ACCEPTANCE,
  DC_AMENDMENT_RESPONSE
} from '../../../../constant/DCAmendment';

const AmendmentStatusIcon = ({
  ownResponse = null,
  acceptanceStatus = null,
  isIssued
}) => {
  if (
    [
      DC_AMENDMENT_RESPONSE.ISSUE_REJECTED,
      DC_AMENDMENT_RESPONSE.ADVISE_REJECTED,
      DC_AMENDMENT_RESPONSE.CONCLUSION_REJECTED,
      DC_AMENDMENT_RESPONSE.DISCARDED
    ].includes(ownResponse) ||
    [DC_AMENDMENT_ACCEPTANCE.REJECTED].includes(acceptanceStatus)
  ) {
    return <StyledSvg src="/assets/svgs/amendment-rejected.svg" />;
  }

  if (
    ((isIssued &&
      [
        DC_AMENDMENT_RESPONSE.APPLIED,
        DC_AMENDMENT_RESPONSE.APPLIED_TO_BENEFICIARY,
        DC_AMENDMENT_RESPONSE.APPLIED_TO_ISSUING_BANK,
        DC_AMENDMENT_RESPONSE.ENDORSE,
        DC_AMENDMENT_RESPONSE.EDIT,
        DC_AMENDMENT_RESPONSE.EDIT_TO_BENEFICIARY,
        DC_AMENDMENT_RESPONSE.EDIT_TO_ISSUING_BANK
      ].includes(ownResponse)) ||
      [
        DC_AMENDMENT_RESPONSE.ISSUE_ACCEPTED,
        DC_AMENDMENT_RESPONSE.ADVISE_ACCEPTED,
        DC_AMENDMENT_RESPONSE.CONFIRM_ACCEPTED,
        DC_AMENDMENT_RESPONSE.CONFIRM_REJECTED,
        DC_AMENDMENT_RESPONSE.CONCLUSION_ACCEPTED
      ].includes(ownResponse)) &&
    [DC_AMENDMENT_ACCEPTANCE.ACCEPTED, DC_AMENDMENT_ACCEPTANCE.ACTIVE].includes(
      acceptanceStatus
    )
  ) {
    return <StyledSvg src="/assets/svgs/amendment-accepted.svg" />;
  }

  return <StyledSvg src="/assets/svgs/amendment-active.svg" />;
};

const StyledSvg = styled(SVG)`
  width: 12px;
  height: 12px;
`;

export default AmendmentStatusIcon;
