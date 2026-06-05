import { render, screen } from '@testing-library/react';
import React from 'react';

import { NetworkTableHeader } from '../components';
import { NETWORK_TAB } from '../constants';

describe('NetworkTableHeader', () => {
  it.each([
    [
      NETWORK_TAB.AUTHORISED_CORPS,
      ['ID', 'Corporate name', 'Authorisation', 'Authorised product'],
      []
    ],
    [
      NETWORK_TAB.ALL_CORPS,
      ['ID', 'Corporate name', 'Authorisation', 'Authorised product'],
      []
    ],
    [
      NETWORK_TAB.ALL_BANKS,
      ['ID', 'Bank name'],
      ['Authorisation', 'Authorised product']
    ]
  ])(
    'should show headers under tab %s for bank user',
    (tab, expectedHeaderListToBeShown, expectedHeaderListNotToBeShown) => {
      createNetworkTableHeader(true, tab);

      expectedHeaderListToBeShown.forEach(header => {
        expect(screen.getByText(header)).toBeInTheDocument();
      });
      expectedHeaderListNotToBeShown.forEach(header => {
        expect(screen.queryByText(header)).not.toBeInTheDocument();
      });
    }
  );

  it.each([
    [
      NETWORK_TAB.ALLOWED_BANKS,
      ['ID', 'Bank name', 'Authorisation', 'Authorised product'],
      []
    ],
    [
      NETWORK_TAB.ALL_BANKS,
      ['ID', 'Bank name', 'Authorisation', 'Authorised product'],
      []
    ],
    [
      NETWORK_TAB.ALL_CORPS,
      ['ID', 'Corporate name'],
      ['Authorisation', 'Authorised product']
    ]
  ])(
    'should show headers under tab %s for corp user',
    (tab, expectedHeaderListToBeShown, expectedHeaderListNotToBeShown) => {
      createNetworkTableHeader(false, tab);

      expectedHeaderListToBeShown.forEach(header => {
        expect(screen.getByText(header)).toBeInTheDocument();
      });
      expectedHeaderListNotToBeShown.forEach(header => {
        expect(screen.queryByText(header)).not.toBeInTheDocument();
      });
    }
  );
});

const createNetworkTableHeader = (isCurrentIdentityBank, currentTab) =>
  render(
    <NetworkTableHeader
      isCurrentIdentityBank={isCurrentIdentityBank}
      currentTab={currentTab}
    />
  );
