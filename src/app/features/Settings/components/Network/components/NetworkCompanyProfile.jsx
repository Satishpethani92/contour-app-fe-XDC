import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';

import CompanyAuthorisationInfo from '../../CompanyAuthorisationInfo';
import CompanyGeneralInfo from '../../CompanyGeneralInfo';
import { Title } from '../../Elements';
import { membershipIsBank } from 'src/appv2/utils/api/membership';
import { isCurrentIdentityBankSelector } from 'src/appv2/modules/identity';

const NetworkCompanyProfile = ({ identity, authorisationStatus }) => {
  const { t } = useTranslation();
  const isCurrentIdentityBank = useSelector(isCurrentIdentityBankSelector);
  const isSelectedIdentityBank = membershipIsBank(identity);

  return (
    <>
      <Title data-testid="NetworkCompanyProfile_title">
        {t(
          membershipIsBank(identity)
            ? 'features.Settings.components.Network.components.NetworkCompanyProfile.header.bankProfile'
            : 'features.Settings.components.Network.components.NetworkCompanyProfile.header.companyProfile'
        )}
      </Title>
      <CompanyGeneralInfo identity={identity} />
      {!(
        (isCurrentIdentityBank && isSelectedIdentityBank) ||
        (!isCurrentIdentityBank && !isSelectedIdentityBank)
      ) && (
        <CompanyAuthorisationInfo
          identity={identity}
          authorisationStatus={authorisationStatus}
        />
      )}
    </>
  );
};

export default NetworkCompanyProfile;
