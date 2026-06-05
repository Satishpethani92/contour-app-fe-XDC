import React from 'react';
import { useTranslation } from 'react-i18next';

import Tab from '../../../../../components/Common/Tab';
import { CompanySettingsTab } from '../../Elements';
import { NETWORK_TAB } from '../constants';

const NetworkFilterTabs = ({
  isCurrentIdentityBank,
  isCompanySettings,
  currentTab,
  onCurrentTabChange
}) => {
  const { t } = useTranslation();
  const tabs = isCurrentIdentityBank ? networkTabsForBank : networkTabsForCorp;
  const TabComponent = isCompanySettings ? CompanySettingsTab : Tab;

  return tabs.map(tab => (
    <TabComponent
      key={tab}
      isSelected={currentTab === tab}
      onClick={() => onCurrentTabChange(tab)}
    >
      {t(networkTabToI18nKey[tab])}
    </TabComponent>
  ));
};

const networkTabsForCorp = [
  NETWORK_TAB.ALLOWED_BANKS,
  NETWORK_TAB.ALL_BANKS,
  NETWORK_TAB.ALL_CORPS
];

const networkTabsForBank = [
  NETWORK_TAB.AUTHORISED_CORPS,
  NETWORK_TAB.ALL_CORPS,
  NETWORK_TAB.ALL_BANKS
];

const networkTabToI18nKey = {
  [NETWORK_TAB.ALL_BANKS]:
    'features.Settings.components.Network.label.allBanks',
  [NETWORK_TAB.ALL_CORPS]:
    'features.Settings.components.Network.label.allCorps',
  [NETWORK_TAB.AUTHORISED_CORPS]:
    'features.Settings.components.Network.label.authorisedCorps',
  [NETWORK_TAB.ALLOWED_BANKS]:
    'features.Settings.components.Network.label.myBanks'
};

export default NetworkFilterTabs;
