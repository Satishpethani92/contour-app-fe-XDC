import {
  MOCK_BANK_LIST,
  MOCK_CORP_LIST,
  MOCK_IDENTITY,
  MOCK_USER_ROLE_LIST,
  MOCK_CORDA_VERSIONS
} from 'src/app/constant/Mock';

import { MOCK_CLIENT_AUTH_MAKER } from './mockData/user';

export const mockReduxState = (
  currentUser = MOCK_CLIENT_AUTH_MAKER,
  currentIdentity = MOCK_IDENTITY.ISSUING_BANK
) => {
  const corporates = currentIdentity.membershipMetadata.isBank
    ? MOCK_CORP_LIST
    : MOCK_CORP_LIST.filter(it => it.clientId !== currentIdentity.clientId);
  const banks = currentIdentity.membershipMetadata.isBank
    ? MOCK_BANK_LIST.filter(it => it.clientId !== currentIdentity.clientId)
    : MOCK_BANK_LIST;
  return {
    user: {
      currentUser,
      userRoleList: MOCK_USER_ROLE_LIST
    },
    identity: {
      currentIdentity,
      corporates,
      banks,
      cordaVersions: MOCK_CORDA_VERSIONS
    }
  };
};
