import React from 'react';
import { Switch, Route } from 'react-router-dom';

import Menu from './Menu';
import MFAContainer from './MFA/MFAContainer';

const Routes = () => {
  return (
    <Switch>
      <Route path="/ui/company/security/mfa" component={MFAContainer} />
      <Route exact path="/ui/company/security" component={Menu} />
    </Switch>
  );
};

export default Routes;
