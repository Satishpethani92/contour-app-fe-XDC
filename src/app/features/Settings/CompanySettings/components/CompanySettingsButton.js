import React from 'react';

import Button from '../../../../components/Common/Button';

import withCompanySettingsColorTheme from './withCompanySettingsColorTheme';

const CompanySettingsButton = props => {
  return <Button smallText {...props} />;
};

export default withCompanySettingsColorTheme(CompanySettingsButton);
