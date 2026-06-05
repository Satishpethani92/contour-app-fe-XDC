import React from 'react';
import { Alert } from '@contour/ui-templates/components';
import { useBNOCacheAlert } from 'src/appv2/modules/app';

import Network from '../../components/Network';
import { Wrapper } from '../components/Elements';

const CompanyNetwork = () => {
  const [, bnoCacheAlertMessage] = useBNOCacheAlert();
  return (
    <>
      {bnoCacheAlertMessage && (
        <Alert margin={{ bottom: 'small' }} message={bnoCacheAlertMessage} />
      )}
      <Wrapper disabledVerticalPadding>
        <Network isCompanySettings />
      </Wrapper>
    </>
  );
};

export default CompanyNetwork;
