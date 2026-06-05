import React from 'react';
import { useTranslation } from 'react-i18next';

import { ListHeader, StyledGridColumn } from '../../Elements';
import { NETWORK_TAB } from '../constants';

const NetworkTableHeader = ({ isCurrentIdentityBank, currentTab }) => {
  const { t } = useTranslation();

  return (
    <ListHeader>
      <StyledGridColumn lg={2} horizontalGutter={64}>
        {t('common.label.contourId', { productName: process.env.PRODUCT_NAME })}
      </StyledGridColumn>
      <StyledGridColumn lg={5}>
        {t(
          currentTab === NETWORK_TAB.ALL_CORPS ||
            currentTab === NETWORK_TAB.AUTHORISED_CORPS
            ? 'features.Settings.components.Network.components.NetworkTableHeader.label.corporateName'
            : 'features.Settings.components.Network.components.NetworkTableHeader.label.bankName'
        )}
      </StyledGridColumn>
      {!(
        (isCurrentIdentityBank && currentTab === NETWORK_TAB.ALL_BANKS) ||
        (!isCurrentIdentityBank && currentTab === NETWORK_TAB.ALL_CORPS)
      ) && (
        <>
          <StyledGridColumn lg={3}>
            {t(
              'features.Settings.components.Network.components.NetworkTableHeader.label.authorisation'
            )}
          </StyledGridColumn>
          <StyledGridColumn lg={2}>
            {t('features.Settings.components.Network.label.authorisedProduct')}
          </StyledGridColumn>
        </>
      )}
    </ListHeader>
  );
};

export default NetworkTableHeader;
