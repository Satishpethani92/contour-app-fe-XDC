import { fireEvent, screen, waitFor } from '@testing-library/react';
import React from 'react';

import BASE_PATH from '../../../../../../appv2/constant/BasePath';
import { MOCK_IDENTITY } from '../../../../../constant/Mock';
import { httpService } from '../../../../../services';
import TestUtils from '../../../../../utils/TestUtils';
import Network from '../index';

import { mockReduxState } from './helpers';
import { mockClientAuth } from './mockData/clientAuth';
import {
  MOCK_CLIENT_AUTH_APPROVER,
  MOCK_CLIENT_AUTH_MAKER,
  MOCK_UNAUTHORISED_ADMIN
} from './mockData/user';

jest.mock('../../../../../services/http');

describe('NetworkRequestFlow', () => {
  it('should not show actions in account settings', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [] })
    );

    TestUtils.renderWithWrapper(mockReduxState(), {
      route: `${BASE_PATH.accountNetwork}/1`,
      path: BASE_PATH.accountNetwork
    })(<Network isCompanySettings={false} />);

    await screen.findByTestId('NetworkDetailView');
    expect(screen.queryByTestId('NetworkRequestHint')).not.toBeInTheDocument();
    expect(screen.queryAllByRole('button').length).toBe(0);
  });

  it('should not show actions to corp admins', async () => {
    httpService.getPermittedIssuingBanks.mockImplementation(() =>
      Promise.resolve([])
    );

    TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_MAKER, MOCK_IDENTITY.APPLICANT),
      {
        route: `${BASE_PATH.companyNetwork}/1`,
        path: BASE_PATH.companyNetwork
      }
    )(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');
    expect(screen.queryByTestId('NetworkRequestHint')).not.toBeInTheDocument();
    expect(screen.queryAllByRole('button').length).toBe(0);
  });

  it('should not show actions when bank is selected', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({
        local: [mockClientAuth(true, null)]
      })
    );

    TestUtils.renderWithWrapper(mockReduxState(), {
      route: `${BASE_PATH.companyNetwork}/3`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');
    expect(screen.queryByTestId('NetworkRequestHint')).not.toBeInTheDocument();
    expect(screen.queryAllByRole('button').length).toBe(0);
  });

  it('should not show actions to unauthorised bank admins', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({
        local: [mockClientAuth(true, null)]
      })
    );

    TestUtils.renderWithWrapper(mockReduxState(MOCK_UNAUTHORISED_ADMIN), {
      route: `${BASE_PATH.companyNetwork}/1`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');
    expect(screen.queryByTestId('NetworkRequestHint')).not.toBeInTheDocument();
    expect(screen.queryAllByRole('button').length).toBe(0);
  });

  it('should clear user input when admin clicks cancel during authorisation', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [] })
    );

    TestUtils.renderWithWrapper(mockReduxState(), {
      route: `${BASE_PATH.companyNetwork}/1`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');
    fireEvent.click(screen.getByRole('button', { name: 'Authorise' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'DC' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Authorise' }));

    expect(screen.getByRole('checkbox', { name: 'DC' })).not.toBeChecked();
  });

  it('should clear user input when admin clicks cancel during deauthorisation', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(true)] })
    );

    TestUtils.renderWithWrapper(mockReduxState(), {
      route: `${BASE_PATH.companyNetwork}/1`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');
    fireEvent.click(screen.getByRole('button', { name: 'Edit authorisation' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'DC' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Edit authorisation' }));

    expect(screen.getByRole('checkbox', { name: 'DC' })).toBeChecked();
  });
});

describe('NetworkRequestFlow, requester admin', () => {
  it('can raise authorisation request', async () => {
    const mockFn = jest.fn(() => Promise.resolve());

    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [] })
    );
    httpService.authorizeClientAuth.mockImplementation(mockFn);

    const { history } = TestUtils.renderWithWrapper(mockReduxState(), {
      route: `${BASE_PATH.companyNetwork}/1`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');
    fireEvent.click(screen.getByRole('button', { name: 'Authorise' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'DC' }));
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(mockFn).toHaveBeenCalledWith('1');
    await waitFor(() => {
      expect(history.location.pathname).toBe(BASE_PATH.companyNetwork);
    });
  });

  it('should not raise authorisation request if the corp remains unauthorised', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [] })
    );

    TestUtils.renderWithWrapper(mockReduxState(), {
      route: `${BASE_PATH.companyNetwork}/1`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');
    fireEvent.click(screen.getByRole('button', { name: 'Authorise' }));

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should not see actions on pending authorisation request', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({
        local: [mockClientAuth(true, null, MOCK_CLIENT_AUTH_MAKER.scopedId)]
      })
    );

    TestUtils.renderWithWrapper(mockReduxState(), {
      route: `${BASE_PATH.companyNetwork}/1`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');
    expect(screen.queryAllByRole('button').length).toBe(0);
  });

  it('can delete rejected authorisation request', async () => {
    const mockFn = jest.fn(() => Promise.resolve());

    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({
        local: [
          mockClientAuth(
            true,
            false,
            MOCK_CLIENT_AUTH_MAKER.scopedId,
            MOCK_CLIENT_AUTH_APPROVER.scopedId
          )
        ]
      })
    );
    httpService.deleteClientAuthDraft.mockImplementation(mockFn);

    const { history } = TestUtils.renderWithWrapper(mockReduxState(), {
      route: `${BASE_PATH.companyNetwork}/1`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');

    expect(screen.queryByTestId('NetworkRequestHint')).toHaveTextContent(
      'Hint: Review the authorisation access changes rejected by the admin.'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(mockFn).toHaveBeenCalledWith('1');
    await waitFor(() => {
      expect(history.location.pathname).toBe(BASE_PATH.companyNetwork);
    });
  });

  it('can raise deauthorisation request', async () => {
    const mockFn = jest.fn(() => Promise.resolve());

    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(true, true)] })
    );
    httpService.deauthorizeClientAuth.mockImplementation(mockFn);

    const { history } = TestUtils.renderWithWrapper(mockReduxState(), {
      route: `${BASE_PATH.companyNetwork}/1`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');
    fireEvent.click(screen.getByRole('button', { name: 'Edit authorisation' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'DC' }));
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(mockFn).toHaveBeenCalledWith('1');
    await waitFor(() => {
      expect(history.location.pathname).toBe(BASE_PATH.companyNetwork);
    });
  });

  it('should not raise deauthorisation request if the corp remains authorised', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({ local: [mockClientAuth(true, true)] })
    );

    TestUtils.renderWithWrapper(mockReduxState(), {
      route: `${BASE_PATH.companyNetwork}/1`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');
    fireEvent.click(screen.getByRole('button', { name: 'Edit authorisation' }));

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should not see actions on pending deauthorisation request', async () => {
    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({
        local: [mockClientAuth(false, null, MOCK_CLIENT_AUTH_MAKER.scopedId)]
      })
    );

    TestUtils.renderWithWrapper(mockReduxState(), {
      route: `${BASE_PATH.companyNetwork}/1`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');
    expect(screen.queryAllByRole('button').length).toBe(0);
  });

  it('can delete rejected deauthorisation request', async () => {
    const mockFn = jest.fn(() => Promise.resolve());

    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({
        local: [
          mockClientAuth(
            false,
            false,
            MOCK_CLIENT_AUTH_MAKER.scopedId,
            MOCK_CLIENT_AUTH_APPROVER.scopedId
          )
        ]
      })
    );
    httpService.deleteClientAuthDraft.mockImplementation(mockFn);

    const { history } = TestUtils.renderWithWrapper(mockReduxState(), {
      route: `${BASE_PATH.companyNetwork}/1`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');

    expect(screen.queryByTestId('NetworkRequestHint')).toHaveTextContent(
      'Hint: Review the authorisation access changes rejected by the admin.'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(mockFn).toHaveBeenCalledWith('1');
    await waitFor(() => {
      expect(history.location.pathname).toBe(BASE_PATH.companyNetwork);
    });
  });
});

describe('NetworkRequestFlow, approver admin', () => {
  it('can verify pending authorisation request', async () => {
    const mockFn = jest.fn(() => Promise.resolve());

    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({
        local: [mockClientAuth(true, null, MOCK_CLIENT_AUTH_MAKER.scopedId)]
      })
    );
    httpService.approveClientAuthDraft.mockImplementation(mockFn);

    const { history } = TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_APPROVER),
      {
        route: `${BASE_PATH.companyNetwork}/1`,
        path: BASE_PATH.companyNetwork
      }
    )(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');

    expect(screen.queryByTestId('NetworkRequestHint')).toHaveTextContent(
      'Hint: Review the authorisation access changes requested by the admin.'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Verify' }));

    expect(screen.getByRole('checkbox', { name: 'DC' })).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: 'DC' })).toBeChecked();

    fireEvent.click(screen.getByRole('button', { name: 'Verify' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(mockFn).toHaveBeenCalledWith('1');
    await waitFor(() => {
      expect(history.location.pathname).toBe(BASE_PATH.companyNetwork);
    });
  });

  it('can reject pending authorisation request', async () => {
    const mockFn = jest.fn(() => Promise.resolve());

    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({
        local: [mockClientAuth(true, null, MOCK_CLIENT_AUTH_MAKER.scopedId)]
      })
    );
    httpService.rejectClientAuthDraft.mockImplementation(mockFn);

    const { history } = TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_APPROVER),
      {
        route: `${BASE_PATH.companyNetwork}/1`,
        path: BASE_PATH.companyNetwork
      }
    )(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');

    expect(screen.queryByTestId('NetworkRequestHint')).toHaveTextContent(
      'Hint: Review the authorisation access changes requested by the admin.'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Verify' }));

    expect(screen.getByRole('checkbox', { name: 'DC' })).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: 'DC' })).toBeChecked();

    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(mockFn).toHaveBeenCalledWith('1');
    await waitFor(() => {
      expect(history.location.pathname).toBe(BASE_PATH.companyNetwork);
    });
  });

  it('should not see actions after authorisation request rejected', async () => {
    const mockFn = jest.fn(() => Promise.resolve());

    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({
        local: [mockClientAuth(true, false, MOCK_CLIENT_AUTH_MAKER.scopedId)]
      })
    );
    httpService.approveClientAuthDraft.mockImplementation(mockFn);

    TestUtils.renderWithWrapper(mockReduxState(MOCK_CLIENT_AUTH_APPROVER), {
      route: `${BASE_PATH.companyNetwork}/1`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');
    expect(screen.queryAllByRole('button').length).toBe(0);
  });

  it('can verify pending deauthorisation request', async () => {
    const mockFn = jest.fn(() => Promise.resolve());

    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({
        local: [mockClientAuth(false, null, MOCK_CLIENT_AUTH_MAKER.scopedId)]
      })
    );
    httpService.approveClientAuthDraft.mockImplementation(mockFn);

    const { history } = TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_APPROVER),
      {
        route: `${BASE_PATH.companyNetwork}/1`,
        path: BASE_PATH.companyNetwork
      }
    )(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');

    expect(screen.queryByTestId('NetworkRequestHint')).toHaveTextContent(
      'Hint: Review the authorisation access changes requested by the admin.'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Verify' }));

    expect(screen.getByRole('checkbox', { name: 'DC' })).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: 'DC' })).not.toBeChecked();

    fireEvent.click(screen.getByRole('button', { name: 'Verify' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(mockFn).toHaveBeenCalledWith('1');
    await waitFor(() => {
      expect(history.location.pathname).toBe(BASE_PATH.companyNetwork);
    });
  });

  it('can reject pending deauthorisation request', async () => {
    const mockFn = jest.fn(() => Promise.resolve());

    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({
        local: [mockClientAuth(false, null, MOCK_CLIENT_AUTH_MAKER.scopedId)]
      })
    );
    httpService.rejectClientAuthDraft.mockImplementation(mockFn);

    const { history } = TestUtils.renderWithWrapper(
      mockReduxState(MOCK_CLIENT_AUTH_APPROVER),
      {
        route: `${BASE_PATH.companyNetwork}/1`,
        path: BASE_PATH.companyNetwork
      }
    )(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');

    expect(screen.queryByTestId('NetworkRequestHint')).toHaveTextContent(
      'Hint: Review the authorisation access changes requested by the admin.'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Verify' }));

    expect(screen.getByRole('checkbox', { name: 'DC' })).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: 'DC' })).not.toBeChecked();

    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(mockFn).toHaveBeenCalledWith('1');
    await waitFor(() => {
      expect(history.location.pathname).toBe(BASE_PATH.companyNetwork);
    });
  });

  it('should not see actions after deauthorisation request rejected', async () => {
    const mockFn = jest.fn(() => Promise.resolve());

    httpService.getAllClientAuths.mockImplementation(() =>
      Promise.resolve({
        local: [mockClientAuth(false, false, MOCK_CLIENT_AUTH_MAKER.scopedId)]
      })
    );
    httpService.approveClientAuthDraft.mockImplementation(mockFn);

    TestUtils.renderWithWrapper(mockReduxState(MOCK_CLIENT_AUTH_APPROVER), {
      route: `${BASE_PATH.companyNetwork}/1`,
      path: BASE_PATH.companyNetwork
    })(<Network isCompanySettings={true} />);

    await screen.findByTestId('NetworkDetailView');
    expect(screen.queryAllByRole('button').length).toBe(0);
  });
});
