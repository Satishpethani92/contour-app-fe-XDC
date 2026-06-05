import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import styled from 'styled-components';

import {
  identityListSelector,
  isCurrentIdentityBankSelector
} from 'src/appv2/modules/identity';
import Loader from '../../../../components/Common/Loader';
import { FunctionHeader, StyledSearchInput } from '../Elements';

import { NetworkFilterTabs, NetworkTable } from './components';
import { NETWORK_AUTH_STATUS, NETWORK_TAB } from './constants';
import { useFetchAllowedBankSet, useFetchClientAuthMap } from './hooks';
import NetworkUtils from './NetworkUtils';
import {
  membershipIsBank,
  membershipIsCorporate
} from 'src/appv2/utils/api/membership';
import { membershipDisplayName } from 'src/appv2/utils/api/membership';
import EmptyListPlaceholder from 'src/app/components/Common/EmptyListPlaceholder';

const NetworkListView = ({ isCompanySettings }) => {
  const { t } = useTranslation();
  const isCurrentIdentityBank = useSelector(isCurrentIdentityBankSelector);
  const identityList = useSelector(identityListSelector);
  const { clientAuthMap, isLoading: isClientAuthLoading } =
    useFetchClientAuthMap(isCurrentIdentityBank);
  const { allowedBankSet, isLoading: isAllowedBankLoading } =
    useFetchAllowedBankSet(isCurrentIdentityBank);
  const [currentTab, setCurrentTab] = useState(
    isCurrentIdentityBank ? NETWORK_TAB.ALL_CORPS : NETWORK_TAB.ALL_BANKS
  );
  const [searchTerm, setSearchTerm] = useState('');

  const filteredIdentityList = identityList
    .filter(
      filterIdentityByTab(
        isCompanySettings,
        currentTab,
        clientAuthMap,
        allowedBankSet
      )
    )
    .filter(filterIdentityBySearchTerm(searchTerm));

  const changeTab = tab => {
    setCurrentTab(tab);
    setSearchTerm('');
  };

  const submit = e => {
    e.preventDefault();
  };

  return (
    <Loader isLoading={isClientAuthLoading || isAllowedBankLoading}>
      <Container data-testid="NetworkListView">
        <FunctionHeader>
          <NetworkFilterTabs
            isCurrentIdentityBank={isCurrentIdentityBank}
            isCompanySettings={isCompanySettings}
            currentTab={currentTab}
            onCurrentTabChange={changeTab}
          />
        </FunctionHeader>
        <FunctionHeader>
          <StyledSearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            onSubmit={submit}
            placeholder={t('common.placeholder.searchWithType', {
              type: t(
                isSearchBank(currentTab)
                  ? 'common.label.bank'
                  : 'common.label.corporate',
                { count: 2 }
              ).toLowerCase()
            })}
          />
        </FunctionHeader>
        {filteredIdentityList.length ? (
          <NetworkTable
            isCurrentIdentityBank={isCurrentIdentityBank}
            isCompanySettings={isCompanySettings}
            identityList={filteredIdentityList}
            clientAuthMap={clientAuthMap}
            allowedBankSet={allowedBankSet}
            currentTab={currentTab}
          />
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <EmptyListPlaceholder />
          </div>
        )}
      </Container>
    </Loader>
  );
};

const isSearchBank = networkTab => {
  switch (networkTab) {
    case NETWORK_TAB.ALL_BANKS:
    case NETWORK_TAB.ALLOWED_BANKS:
      return true;
    default:
      return false;
  }
};

const filterIdentityByTab =
  (isCompanySettings, networkTab, clientAuthMap, allowedBankSet) =>
  identity => {
    switch (networkTab) {
      case NETWORK_TAB.ALL_BANKS:
        return membershipIsBank(identity);
      case NETWORK_TAB.ALL_CORPS:
        return membershipIsCorporate(identity);
      case NETWORK_TAB.AUTHORISED_CORPS:
        return (
          membershipIsCorporate(identity) &&
          NetworkUtils.getStatusFromClientAuth(
            clientAuthMap.get(identity.clientId),
            isCompanySettings
          ) !== NETWORK_AUTH_STATUS.DEAUTHORISED
        );
      case NETWORK_TAB.ALLOWED_BANKS:
        return membershipIsBank(identity) && allowedBankSet.has(identity.party);
    }
  };

const filterIdentityBySearchTerm = searchTerm => {
  const searchTeamRegExp = new RegExp(searchTerm, 'i');
  return identity => {
    if (!searchTerm) {
      return true;
    }
    const clientId = identity.clientId;
    const displayName = membershipDisplayName(identity);

    return (
      searchTeamRegExp.test(clientId) || searchTeamRegExp.test(displayName)
    );
  };
};

const Container = styled.div`
  padding: 16px 0;
`;

export default NetworkListView;
