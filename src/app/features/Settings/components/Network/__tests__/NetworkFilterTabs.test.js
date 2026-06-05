import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import { NetworkFilterTabs } from '../components';
import { NETWORK_TAB } from '../constants';

describe('NetworkFilterTab', () => {
  it('should show tabs for bank user', () => {
    const fn = jest.fn();
    render(
      <NetworkFilterTabs
        isCurrentIdentityBank={true}
        currentTab={NETWORK_TAB.ALL_BANKS}
        onCurrentTabChange={fn}
      />
    );

    expect(screen.getByText('Authorised corporates')).toBeInTheDocument();
    expect(screen.getByText('Network (corporate)')).toBeInTheDocument();
    expect(screen.getByText('Network (bank)')).toBeInTheDocument();
    expect(screen.queryByText('My banks')).not.toBeInTheDocument();
  });

  it('should show tab for corp user', () => {
    const fn = jest.fn();
    render(
      <NetworkFilterTabs
        isCurrentIdentityBank={false}
        currentTab={NETWORK_TAB.ALL_CORPS}
        onCurrentTabChange={fn}
      />
    );

    expect(screen.getByText('My banks')).toBeInTheDocument();
    expect(screen.getByText('Network (corporate)')).toBeInTheDocument();
    expect(screen.getByText('Network (bank)')).toBeInTheDocument();
    expect(screen.queryByText('Authorised corporates')).not.toBeInTheDocument();
  });

  it.each([
    [NETWORK_TAB.AUTHORISED_CORPS, 'Authorised corporates'],
    [NETWORK_TAB.ALL_CORPS, 'Network (corporate)'],
    [NETWORK_TAB.ALL_BANKS, 'Network (bank)']
  ])(
    'should show selected when NETWORK_TAB.%s is selected',
    (selectedTab, expectedTab) => {
      const fn = jest.fn();
      render(
        <NetworkFilterTabs
          isCurrentIdentityBank={true}
          currentTab={selectedTab}
          onCurrentTabChange={fn}
        />
      );

      expect(screen.getByText(expectedTab)).toHaveStyle({
        borderBottomStyle: 'solid'
      });
    }
  );

  it(`should show selected when ${NETWORK_TAB.ALLOWED_BANKS} is selected`, () => {
    const fn = jest.fn();
    render(
      <NetworkFilterTabs
        isCurrentIdentityBank={false}
        currentTab={NETWORK_TAB.ALLOWED_BANKS}
        onCurrentTabChange={fn}
      />
    );

    expect(screen.getByText('My banks')).toHaveStyle({
      borderBottomStyle: 'solid'
    });
  });

  it.each([
    [NETWORK_TAB.AUTHORISED_CORPS, 'Authorised corporates'],
    [NETWORK_TAB.ALL_CORPS, 'Network (corporate)'],
    [NETWORK_TAB.ALL_BANKS, 'Network (bank)']
  ])(
    'should emit NETWORK_TAB.%s when %s is clicked',
    (expectedTab, tabName) => {
      const fn = jest.fn();
      render(
        <NetworkFilterTabs
          isCurrentIdentityBank={true}
          currentTab={NETWORK_TAB.ALL_BANKS}
          onCurrentTabChange={fn}
        />
      );

      fireEvent.click(screen.getByText(tabName));
      expect(fn).toHaveBeenCalledWith(expectedTab);
    }
  );

  it('should emit NETWORK_TAB.ALLOWED_BANKS when my bank is clicked', () => {
    const fn = jest.fn();
    render(
      <NetworkFilterTabs
        isCurrentIdentityBank={false}
        currentTab={NETWORK_TAB.ALL_BANKS}
        onCurrentTabChange={fn}
      />
    );

    fireEvent.click(screen.getByText('My banks'));
    expect(fn).toHaveBeenCalledWith(NETWORK_TAB.ALLOWED_BANKS);
  });
});
