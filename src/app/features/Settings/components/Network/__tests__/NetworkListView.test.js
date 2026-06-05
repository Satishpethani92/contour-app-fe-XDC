import { fireEvent, screen } from '@testing-library/react';
import React from 'react';

import { MOCK_IDENTITY } from '../../../../../constant/Mock';
import { httpService } from '../../../../../services';
import TestUtils from '../../../../../utils/TestUtils';
import NetworkListView from '../NetworkListView';

import { mockReduxState } from './helpers';
import { mockClientAuth } from './mockData/clientAuth';
import { MOCK_CLIENT_AUTH_MAKER } from './mockData/user';

jest.mock('../../../../../services/http');

describe('NetworkListView', () => {
  it('should render for bank user', async () => {
    const mockGetAllClientAuthsFn = jest.fn(() =>
      Promise.resolve({ local: [] })
    );
    const mockGetPermittedIssuingBanksFn = jest.fn(() =>
      Promise.resolve({ contents: [] })
    );

    httpService.getAllClientAuths.mockImplementation(mockGetAllClientAuthsFn);
    httpService.getPermittedIssuingBanks.mockImplementation(
      mockGetPermittedIssuingBanksFn
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={true} />
    );

    await screen.findByTestId('NetworkListView');
    expect(screen.container);
    expect(mockGetAllClientAuthsFn).toHaveBeenCalledTimes(1);
    expect(mockGetPermittedIssuingBanksFn).toHaveBeenCalledTimes(0);
  });

  it('should render for corp user', async () => {
    const mockGetAllClientAuthsFn = jest.fn(() =>
      Promise.resolve({ local: [] })
    );
    const mockGetPermittedIssuingBanksFn = jest.fn(() =>
      Promise.resolve({ contents: [] })
    );

    httpService.getAllClientAuths.mockImplementation(mockGetAllClientAuthsFn);
    httpService.getPermittedIssuingBanks.mockImplementation(
      mockGetPermittedIssuingBanksFn
    );

    TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_MAKER, MOCK_IDENTITY.APPLICANT)
    )(<NetworkListView isCompanySettings={true} />);

    await screen.findByTestId('NetworkListView');
    expect(screen.container);
    expect(mockGetAllClientAuthsFn).toHaveBeenCalledTimes(0);
    expect(mockGetPermittedIssuingBanksFn).toHaveBeenCalledTimes(1);
  });

  it('should show all banks when NETWORK_TAB.ALL_BANKS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={true} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Network (bank)'));

    expect(screen.getByText('Issuing Bank Ltd.')).toBeInTheDocument();
    expect(screen.getByText('Advising Bank Ltd.')).toBeInTheDocument();
    expect(screen.queryByText('Applicant Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });

  it('should show all corps when NETWORK_TAB.ALL_CORPS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={true} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Network (corporate)'));

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.getByText('Applicant Ltd.')).toBeInTheDocument();
    expect(screen.getByText('Beneficiary Ltd.')).toBeInTheDocument();
  });

  it('should show allowed banks when NETWORK_TAB.ALLOWED_BANKS tab is selected', async () => {
    httpService.getPermittedIssuingBanks.mockImplementation(() =>
      Promise.resolve({ contents: [MOCK_IDENTITY.ISSUING_BANK.party] })
    );

    TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_MAKER, MOCK_IDENTITY.APPLICANT)
    )(<NetworkListView isCompanySettings={true} />);

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('My banks'));

    expect(screen.getByText('Issuing Bank Ltd.')).toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Applicant Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });

  it('should filter identity by search term', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={true} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Network (bank)'));
    fireEvent.change(screen.getByTestId('SearchInput-input'), {
      target: { value: 'advis' }
    });

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.getByText('Advising Bank Ltd.')).toBeInTheDocument();
    expect(screen.queryByText('Applicant Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();

    fireEvent.change(screen.getByTestId('SearchInput-input'), {
      target: { value: '3' }
    });
    fireEvent.submit(screen.getByTestId('SearchInput-input'));

    expect(screen.getByText('Issuing Bank Ltd.')).toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Applicant Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });

  it('should clear search field when tab is changed', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={true} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Network (bank)'));
    fireEvent.change(screen.getByTestId('SearchInput-input'), {
      target: { value: 'atlantic' }
    });
    fireEvent.click(screen.getByText('Network (corporate)'));

    expect(screen.queryByTestId('SearchInput-input')).toHaveValue('');
  });
});

describe('NetworkListView in company settings', () => {
  it('should show authorised corps when NETWORK_TAB.AUTHORISED_CORPS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(true, true)] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={true} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Authorised corporates'));

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.getByText('Applicant Ltd.')).toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });

  it('should show pending authorisation corps when NETWORK_TAB.AUTHORISED_CORPS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(true, null)] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={true} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Authorised corporates'));

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.getByText('Applicant Ltd.')).toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });

  it('should show authorisation rejected corps when NETWORK_TAB.AUTHORISED_CORPS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(true, false)] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={true} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Authorised corporates'));

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.getByText('Applicant Ltd.')).toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });

  it('should not show deauthorised corps when NETWORK_TAB.AUTHORISED_CORPS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(false, true)] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={true} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Authorised corporates'));

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Applicant Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });

  it('should show pending deauthorisation corps when NETWORK_TAB.AUTHORISED_CORPS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(false, null)] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={true} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Authorised corporates'));

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.getByText('Applicant Ltd.')).toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });

  it('should show deauthorisation rejected corps when NETWORK_TAB.AUTHORISED_CORPS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(false, false)] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={true} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Authorised corporates'));

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.getByText('Applicant Ltd.')).toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });
});

describe('NetworkListView in account settings', () => {
  it('should show authorised corps when NETWORK_TAB.AUTHORISED_CORPS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(true, true)] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={false} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Authorised corporates'));

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.getByText('Applicant Ltd.')).toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });

  it('should not show pending authorisation corps when NETWORK_TAB.AUTHORISED_CORPS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(true, null)] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={false} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Authorised corporates'));

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Applicant Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });

  it('should not show authorisation rejected corps when NETWORK_TAB.AUTHORISED_CORPS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(true, false)] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={false} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Authorised corporates'));

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Applicant Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });

  it('should not show deauthorised corps when NETWORK_TAB.AUTHORISED_CORPS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(false, true)] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={false} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Authorised corporates'));

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Applicant Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });

  it('should show pending deauthorisation corps when NETWORK_TAB.AUTHORISED_CORPS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(false, null)] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={false} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Authorised corporates'));

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.getByText('Applicant Ltd.')).toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });

  it('should show deauthorisation rejected corps when NETWORK_TAB.AUTHORISED_CORPS tab is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(false, false)] })
    );

    TestUtils.renderWithWrapper(mockReduxState())(
      <NetworkListView isCompanySettings={false} />
    );

    await screen.findByTestId('NetworkListView');
    fireEvent.click(screen.getByText('Authorised corporates'));

    expect(screen.queryByText('Issuing Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.queryByText('Advising Bank Ltd.')).not.toBeInTheDocument();
    expect(screen.getByText('Applicant Ltd.')).toBeInTheDocument();
    expect(screen.queryByText('Beneficiary Ltd.')).not.toBeInTheDocument();
  });
});
