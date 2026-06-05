import React from 'react';
import { useSelector } from 'react-redux';
import { isDCEnabledSelector } from 'src/appv2/modules/identity';
import { canCurrentUserAccessDC } from 'src/appv2/modules/user';

import NoProductAccess from '../components/Common/NoProductAccess';

const withDCAccessCheck = noProductAccessProps => WrappedComponent => props => {
  const isDCEnabled = useSelector(isDCEnabledSelector);
  const canAccessDC = useSelector(canCurrentUserAccessDC);

  if (isDCEnabled && canAccessDC) {
    return <WrappedComponent {...props} />;
  } else {
    return <NoProductAccess {...noProductAccessProps} />;
  }
};

export default withDCAccessCheck;
