import React from 'react';
import { Redirect } from 'react-router-dom';
import { userService } from 'Services';
import { UserParty } from 'src/types';
import { MainRoutes } from 'src/appv2/routes';
import ApplicantViewDP from 'Voltron/features/DP/ApplicantViewDP';
import BeneficiaryViewDP from 'Voltron/features/DP/BeneficiaryViewDP';
import IssuingBankViewDP from 'Voltron/features/DP/IssuingBankViewDP';
import ExportBankViewDP from 'Voltron/features/DP/ExportBankViewDP';

const DPHigherComponent = props => {
  // get role
  const userRole = userService.currentRole;

  // get component
  const userRoleDPComponentMap = {
    [UserParty.applicant]: ApplicantViewDP,
    [UserParty.beneficiary]: BeneficiaryViewDP,
    [UserParty.issuingBank]: IssuingBankViewDP,
    [UserParty.advisingBank]: ExportBankViewDP,
    [UserParty.availableWithBank]: ExportBankViewDP,
    [UserParty.confirmingBank]: ExportBankViewDP,
    [UserParty.nominatedBank]: ExportBankViewDP
  };

  const DPComponent = userRoleDPComponentMap[userRole];

  return DPComponent ? (
    <DPComponent {...props} />
  ) : (
    <Redirect to={MainRoutes.ERROR} />
  );
};

// Imported by string into routes
export default DPHigherComponent;
