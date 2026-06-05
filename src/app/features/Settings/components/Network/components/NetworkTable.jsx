import React from 'react';

import NetworkTableHeader from './NetworkTableHeader';
import NetworkTableRow from './NetworkTableRow';

const NetworkTable = ({
  isCurrentIdentityBank,
  isCompanySettings,
  identityList,
  clientAuthMap,
  allowedBankSet,
  currentTab
}) => {
  return (
    <>
      <NetworkTableHeader
        isCurrentIdentityBank={isCurrentIdentityBank}
        currentTab={currentTab}
      />
      {identityList.map(identity => (
        <NetworkTableRow
          key={identity.clientId}
          identity={identity}
          isCurrentIdentityBank={isCurrentIdentityBank}
          isCompanySettings={isCompanySettings}
          currentTab={currentTab}
          clientAuth={clientAuthMap.get(identity.clientId)}
          isAllowedBank={allowedBankSet.has(identity.party)}
        />
      ))}
    </>
  );
};

export default NetworkTable;
