import { screen } from '@testing-library/react';
import React from 'react';

import { MOCK_IDENTITY_LIST } from '../../../../../constant/Mock';
import TestUtils from '../../../../../utils/TestUtils';
import { NetworkTable } from '../components';
import { NETWORK_TAB } from '../constants';

import { mockReduxState } from './helpers';

describe('NetworkTable', () => {
  it('should render', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTable
        isCurrentIdentityBank={true}
        isCompanySettings={true}
        identityList={MOCK_IDENTITY_LIST}
        clientAuthMap={new Map()}
        allowedBankSet={new Set()}
        currentTab={NETWORK_TAB.ALL_BANKS}
      />
    );

    expect(screen.getAllByTestId('row').length).toBe(4);
  });
});
