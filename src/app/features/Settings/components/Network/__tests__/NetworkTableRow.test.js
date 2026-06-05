import { screen } from '@testing-library/react';
import React from 'react';

import { MOCK_IDENTITY } from '../../../../../constant/Mock';
import TestUtils from '../../../../../utils/TestUtils';
import { NetworkTableRow } from '../components';
import { NETWORK_TAB } from '../constants';

import { mockReduxState } from './helpers';
import { mockClientAuth } from './mockData/clientAuth';
import {
  MOCK_CLIENT_AUTH_APPROVER,
  MOCK_CLIENT_AUTH_MAKER
} from './mockData/user';

describe('NetworkTableRow', () => {
  it('should show unauthorised corp fo bank user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={false}
        currentTab={NETWORK_TAB.ALL_CORPS}
      />
    );
    assertRow(1, 'Applicant Ltd.', '', '')(screen);
  });

  it('should show authorised corp for bank user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={false}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(true, true)}
      />
    );
    assertRow(1, 'Applicant Ltd.', 'Authorised', 'DC')(screen);
  });

  it('should show deauthorised corp for bank user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={false}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(false, true)}
      />
    );
    assertRow(1, 'Applicant Ltd.', '', '')(screen);
  });

  it('should show bank for bank user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.ISSUING_BANK}
        isCurrentIdentityBank={true}
        isCompanySettings={false}
        currentTab={NETWORK_TAB.ALL_BANKS}
      />
    );
    assertRow(3, 'Issuing Bank Ltd.', null, null)(screen);
  });

  it('should show allowed bank for corp user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.ISSUING_BANK}
        isCurrentIdentityBank={false}
        isCompanySettings={false}
        currentTab={NETWORK_TAB.ALL_BANKS}
        isAllowedBank={true}
      />
    );
    assertRow(3, 'Issuing Bank Ltd.', 'Authorised', 'DC')(screen);
  });

  it('should show disallowed bank for corp user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.ISSUING_BANK}
        isCurrentIdentityBank={false}
        isCompanySettings={false}
        currentTab={NETWORK_TAB.ALL_BANKS}
        isAllowedBank={false}
      />
    );
    assertRow(3, 'Issuing Bank Ltd.', '', '')(screen);
  });

  it('should show corp for corp user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={false}
        isCompanySettings={false}
        currentTab={NETWORK_TAB.ALL_CORPS}
      />
    );
    assertRow(1, 'Applicant Ltd.', null, null)(screen);
  });
});

describe('NetworkTableRow in company settings', () => {
  it('should show pending authorised corp for bank user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={true}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(true, null)}
      />
    );
    assertRow(1, 'Applicant Ltd.', 'Pending authorisation', '')(screen);
    expect(screen.getByTestId('authorisationStatus')).toHaveStyle({
      fontStyle: 'italic',
      color: '#afafaf'
    });
  });

  it('should show authorisation rejected corp for bank user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={true}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(true, false)}
      />
    );
    assertRow(1, 'Applicant Ltd.', 'Authorisation rejected', '')(screen);
    expect(screen.getByTestId('authorisationStatus')).toHaveStyle({
      color: '#c71515'
    });
  });

  it('should show pending deauthorised corp for bank user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={true}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(false, null)}
      />
    );
    assertRow(1, 'Applicant Ltd.', 'Pending deauthorisation', 'DC')(screen);
    expect(screen.getByTestId('authorisationStatus')).toHaveStyle({
      fontStyle: 'italic',
      color: '#afafaf'
    });
  });

  it('should show deauthorisation rejected corp for bank user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={true}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(false, false)}
      />
    );
    assertRow(1, 'Applicant Ltd.', 'Deauthorisation rejected', 'DC')(screen);
    expect(screen.getByTestId('authorisationStatus')).toHaveStyle({
      color: '#c71515'
    });
  });

  it('should show action bar for approver in pending request', () => {
    TestUtils.renderWithWrapper(mockReduxState(MOCK_CLIENT_AUTH_APPROVER))(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={true}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(true, null, MOCK_CLIENT_AUTH_MAKER.scopedId)}
      />
    );

    expect(screen.getByTestId('row')).toHaveStyle({
      borderLeft: 'solid 4px #ff6400',
      fontWeight: 'bold'
    });
  });

  it('should not show action bar for requester in pending request', () => {
    TestUtils.renderWithWrapper(mockReduxState(MOCK_CLIENT_AUTH_MAKER))(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={true}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(true, null, MOCK_CLIENT_AUTH_MAKER.scopedId)}
      />
    );

    expect(screen.getByTestId('row')).not.toHaveStyle({
      borderLeft: 'solid 4px #ff6400',
      fontWeight: 'bold'
    });
  });

  it('should not show action bar for approver in rejected request', () => {
    TestUtils.renderWithWrapper(mockReduxState(MOCK_CLIENT_AUTH_APPROVER))(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={true}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(
          true,
          false,
          MOCK_CLIENT_AUTH_MAKER.scopedId
        )}
      />
    );

    expect(screen.getByTestId('row')).not.toHaveStyle({
      borderLeft: 'solid 4px #ff6400',
      fontWeight: 'bold'
    });
  });

  it('should show action bar for requester in rejected request', () => {
    TestUtils.renderWithWrapper(mockReduxState(MOCK_CLIENT_AUTH_MAKER))(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={true}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(
          true,
          false,
          MOCK_CLIENT_AUTH_MAKER.scopedId
        )}
      />
    );

    expect(screen.getByTestId('row')).toHaveStyle({
      borderLeft: 'solid 4px #ff6400',
      fontWeight: 'bold'
    });
  });
});

describe('NetworkTableRow in account settings', () => {
  it('should show deauthorised for pending authorised corp for bank user', async () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={false}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(true, null)}
      />
    );
    assertRow(1, 'Applicant Ltd.', '', '')(screen);
    expect(screen.getByTestId('authorisationStatus')).not.toHaveStyle({
      fontStyle: 'italic',
      color: '#afafaf'
    });
  });

  it('should show deauthorised for authorisation rejected corp for bank user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={false}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(true, false)}
      />
    );
    assertRow(1, 'Applicant Ltd.', '', '')(screen);
    expect(screen.getByTestId('authorisationStatus')).not.toHaveStyle({
      color: '#c71515'
    });
  });

  it('should show authorised for pending deauthorised corp for bank user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={false}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(false, null)}
      />
    );
    assertRow(1, 'Applicant Ltd.', 'Authorised', 'DC')(screen);
    expect(screen.getByTestId('authorisationStatus')).not.toHaveStyle({
      fontStyle: 'italic',
      color: '#afafaf'
    });
  });

  it('should show authorised for deauthorisation rejected corp for bank user', () => {
    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={false}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(false, false)}
      />
    );
    assertRow(1, 'Applicant Ltd.', 'Authorised', 'DC')(screen);
    expect(screen.getByTestId('authorisationStatus')).not.toHaveStyle({
      color: '#c71515'
    });
  });

  it('should not show action bar', () => {
    TestUtils.renderWithWrapper(mockReduxState(MOCK_CLIENT_AUTH_APPROVER))(
      <NetworkTableRow
        identity={MOCK_IDENTITY.APPLICANT}
        isCurrentIdentityBank={true}
        isCompanySettings={false}
        currentTab={NETWORK_TAB.ALL_CORPS}
        clientAuth={mockClientAuth(true, null, MOCK_CLIENT_AUTH_MAKER.scopedId)}
      />
    );

    expect(screen.getByTestId('row')).not.toHaveStyle({
      borderLeft: 'solid 4px #ff6400',
      fontWeight: 'bold'
    });
  });
});
const assertRow =
  (
    expectedClientId,
    expectedPartyName,
    expectedAuthorisationStatus,
    expectedAuthorisationProduct
  ) =>
  el => {
    expect(el.getByTestId('contourId')).toHaveTextContent(expectedClientId);
    expect(el.getByTestId('partyName')).toHaveTextContent(expectedPartyName);
    if (expectedAuthorisationStatus) {
      expect(el.getByTestId('authorisationStatus')).toHaveTextContent(
        expectedAuthorisationStatus
      );
    } else if (expectedAuthorisationStatus === null) {
      expect(el.queryByTestId('authorisationStatus')).not.toBeInTheDocument();
    } else {
      expect(el.getByTestId('authorisationStatus')).toHaveTextContent(/^$/);
    }
    if (expectedAuthorisationProduct) {
      expect(el.getByTestId('authorisationProduct')).toHaveTextContent(
        expectedAuthorisationProduct
      );
    } else if (expectedAuthorisationProduct === null) {
      expect(el.queryByTestId('authorisationProduct')).not.toBeInTheDocument();
    } else {
      expect(el.getByTestId('authorisationProduct')).toHaveTextContent(/^$/);
    }
  };
