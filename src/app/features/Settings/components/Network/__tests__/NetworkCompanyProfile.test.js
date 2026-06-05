import { screen } from '@testing-library/react';
import React from 'react';

import { MOCK_IDENTITY } from '../../../../../constant/Mock';
import TestUtils from '../../../../../utils/TestUtils';
import { NetworkCompanyProfile } from '../components';
import { NETWORK_AUTH_STATUS } from '../constants';

import { mockReduxState } from './helpers';
import { MOCK_CLIENT_AUTH_MAKER } from './mockData/user';

describe('NetworkCompanyProfile, bank user', () => {
  it('should see authorised corp profile', async () => {
    TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_MAKER, MOCK_IDENTITY.ISSUING_BANK)
    )(
      <NetworkCompanyProfile
        identity={MOCK_IDENTITY.APPLICANT}
        authorisationStatus={NETWORK_AUTH_STATUS.AUTHORISED}
      />
    );

    expect(screen.getByTestId('NetworkCompanyProfile_title')).toHaveTextContent(
      'Company profile'
    );
    assertProfile({
      contourId: '1',
      companyLegalName: 'Applicant Limited',
      contourName: 'Applicant Ltd.',
      role: 'Corporate',
      identifierType: 'BEI',
      identifierTypeValue: 'APPBEI',
      registeredAddress: 'Applicant address',
      productAccess: 'Import DC, Export DC',
      authorisedProduct: 'DC'
    });
  });

  it('should see pending authorisation corp profile', async () => {
    TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_MAKER, MOCK_IDENTITY.ISSUING_BANK)
    )(
      <NetworkCompanyProfile
        identity={MOCK_IDENTITY.APPLICANT}
        authorisationStatus={NETWORK_AUTH_STATUS.PENDING_AUTHORISATION}
      />
    );

    expect(screen.getByTestId('NetworkCompanyProfile_title')).toHaveTextContent(
      'Company profile'
    );
    assertProfile({
      contourId: '1',
      companyLegalName: 'Applicant Limited',
      contourName: 'Applicant Ltd.',
      role: 'Corporate',
      identifierType: 'BEI',
      identifierTypeValue: 'APPBEI',
      registeredAddress: 'Applicant address',
      productAccess: 'Import DC, Export DC',
      authorisedProduct: 'DC (Pending authorisation)'
    });
    expect(screen.getByTestId('authorisedProduct')).toHaveStyle({
      color: '#ff6400',
      fontStyle: 'italic'
    });
  });

  it('should see authorisation rejected corp profile', async () => {
    TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_MAKER, MOCK_IDENTITY.ISSUING_BANK)
    )(
      <NetworkCompanyProfile
        identity={MOCK_IDENTITY.APPLICANT}
        authorisationStatus={NETWORK_AUTH_STATUS.AUTHORISATION_REJECTED}
      />
    );

    expect(screen.getByTestId('NetworkCompanyProfile_title')).toHaveTextContent(
      'Company profile'
    );
    assertProfile({
      contourId: '1',
      companyLegalName: 'Applicant Limited',
      contourName: 'Applicant Ltd.',
      role: 'Corporate',
      identifierType: 'BEI',
      identifierTypeValue: 'APPBEI',
      registeredAddress: 'Applicant address',
      productAccess: 'Import DC, Export DC',
      authorisedProduct: 'DC (Authorisation rejected)'
    });
    expect(screen.getByTestId('authorisedProduct')).toHaveStyle({
      color: '#c71515',
      fontStyle: 'italic'
    });
  });

  it('should see deauthorised corp profile', async () => {
    TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_MAKER, MOCK_IDENTITY.ISSUING_BANK)
    )(
      <NetworkCompanyProfile
        identity={MOCK_IDENTITY.APPLICANT}
        authorisationStatus={NETWORK_AUTH_STATUS.DEAUTHORISED}
      />
    );

    expect(screen.getByTestId('NetworkCompanyProfile_title')).toHaveTextContent(
      'Company profile'
    );
    assertProfile({
      contourId: '1',
      companyLegalName: 'Applicant Limited',
      contourName: 'Applicant Ltd.',
      role: 'Corporate',
      identifierType: 'BEI',
      identifierTypeValue: 'APPBEI',
      registeredAddress: 'Applicant address',
      productAccess: 'Import DC, Export DC',
      authorisedProduct: ''
    });
  });

  it('should see pending deauthorisation corp profile', async () => {
    TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_MAKER, MOCK_IDENTITY.ISSUING_BANK)
    )(
      <NetworkCompanyProfile
        identity={MOCK_IDENTITY.APPLICANT}
        authorisationStatus={NETWORK_AUTH_STATUS.PENDING_DEAUTHORISATION}
      />
    );

    expect(screen.getByTestId('NetworkCompanyProfile_title')).toHaveTextContent(
      'Company profile'
    );
    assertProfile({
      contourId: '1',
      companyLegalName: 'Applicant Limited',
      contourName: 'Applicant Ltd.',
      role: 'Corporate',
      identifierType: 'BEI',
      identifierTypeValue: 'APPBEI',
      registeredAddress: 'Applicant address',
      productAccess: 'Import DC, Export DC',
      authorisedProduct: 'DC (Pending deauthorisation)'
    });
    expect(screen.getByTestId('authorisedProduct')).toHaveStyle({
      color: '#ff6400',
      fontStyle: 'italic'
    });
  });

  it('should see deauthorisation rejected corp profile', async () => {
    TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_MAKER, MOCK_IDENTITY.ISSUING_BANK)
    )(
      <NetworkCompanyProfile
        identity={MOCK_IDENTITY.APPLICANT}
        authorisationStatus={NETWORK_AUTH_STATUS.DEAUTHORISATION_REJECTED}
      />
    );

    expect(screen.getByTestId('NetworkCompanyProfile_title')).toHaveTextContent(
      'Company profile'
    );
    assertProfile({
      contourId: '1',
      companyLegalName: 'Applicant Limited',
      contourName: 'Applicant Ltd.',
      role: 'Corporate',
      identifierType: 'BEI',
      identifierTypeValue: 'APPBEI',
      registeredAddress: 'Applicant address',
      productAccess: 'Import DC, Export DC',
      authorisedProduct: 'DC (Deauthorisation rejected)'
    });
    expect(screen.getByTestId('authorisedProduct')).toHaveStyle({
      color: '#c71515',
      fontStyle: 'italic'
    });
  });

  it('should see bank profile', async () => {
    TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_MAKER, MOCK_IDENTITY.ISSUING_BANK)
    )(
      <NetworkCompanyProfile
        identity={MOCK_IDENTITY.ISSUING_BANK}
        authorisationStatus={NETWORK_AUTH_STATUS.AUTHORISED}
      />
    );

    expect(screen.getByTestId('NetworkCompanyProfile_title')).toHaveTextContent(
      'Bank profile'
    );
    assertProfile({
      contourId: '3',
      companyLegalName: 'Issuing Bank Limited',
      contourName: 'Issuing Bank Ltd.',
      role: 'Bank',
      identifierType: 'BIC',
      identifierTypeValue: 'ISSBIC',
      registeredAddress: 'Issuing Bank address',
      productAccess: 'Import DC, Export DC'
    });
    expect(screen.queryByTestId('authorisedProduct')).not.toBeInTheDocument();
  });
});

describe('NetworkCompanyProfile, corp user', () => {
  it('should see allowed bank profile', async () => {
    TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_MAKER, MOCK_IDENTITY.APPLICANT)
    )(
      <NetworkCompanyProfile
        identity={MOCK_IDENTITY.ISSUING_BANK}
        authorisationStatus={NETWORK_AUTH_STATUS.AUTHORISED}
      />
    );

    expect(screen.getByTestId('NetworkCompanyProfile_title')).toHaveTextContent(
      'Bank profile'
    );
    assertProfile({
      contourId: '3',
      companyLegalName: 'Issuing Bank Limited',
      contourName: 'Issuing Bank Ltd.',
      role: 'Bank',
      identifierType: 'BIC',
      identifierTypeValue: 'ISSBIC',
      registeredAddress: 'Issuing Bank address',
      productAccess: 'Import DC, Export DC',
      authorisedProduct: 'DC'
    });
  });

  it('should see disallowed bank profile', async () => {
    TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_MAKER, MOCK_IDENTITY.APPLICANT)
    )(
      <NetworkCompanyProfile
        identity={MOCK_IDENTITY.ISSUING_BANK}
        authorisationStatus={NETWORK_AUTH_STATUS.DEAUTHORISED}
      />
    );

    expect(screen.getByTestId('NetworkCompanyProfile_title')).toHaveTextContent(
      'Bank profile'
    );
    assertProfile({
      contourId: '3',
      companyLegalName: 'Issuing Bank Limited',
      contourName: 'Issuing Bank Ltd.',
      role: 'Bank',
      identifierType: 'BIC',
      identifierTypeValue: 'ISSBIC',
      registeredAddress: 'Issuing Bank address',
      productAccess: 'Import DC, Export DC',
      authorisedProduct: ''
    });
  });

  it('should see corp profile', async () => {
    TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_MAKER, MOCK_IDENTITY.APPLICANT)
    )(
      <NetworkCompanyProfile
        identity={MOCK_IDENTITY.APPLICANT}
        authorisationStatus={NETWORK_AUTH_STATUS.AUTHORISED}
      />
    );

    expect(screen.getByTestId('NetworkCompanyProfile_title')).toHaveTextContent(
      'Company profile'
    );
    assertProfile({
      contourId: '1',
      companyLegalName: 'Applicant Limited',
      contourName: 'Applicant Ltd.',
      role: 'Corporate',
      identifierType: 'BEI',
      identifierTypeValue: 'APPBEI',
      registeredAddress: 'Applicant address',
      productAccess: 'Import DC, Export DC'
    });
    expect(screen.queryByTestId('authorisedProduct')).not.toBeInTheDocument();
  });
});

const assertProfile = expectProfile => {
  Object.keys(expectProfile).forEach(key => {
    const expectedValue = expectProfile[key];
    expect(screen.getByTestId(key)).toHaveTextContent(expectedValue);
  });
};
