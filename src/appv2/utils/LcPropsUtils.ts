import { identityParties } from 'src/appv2/utils/api/utils';
import { Identity, LCResponse, Parties, responseByParty } from 'src/types';
import { partyIdentity } from 'src/appv2/utils/api/utils';
import { UserRoleType } from 'src/appv2/constant/User';

const getPartyByRoleFromLcParties = (
  role: UserRoleType,
  lcParties?: Parties
) => {
  if (!lcParties || !role) {
    return null;
  }

  return partyIdentity(role, lcParties);
};

// Return list of user parties
const getRolesByPartyFromLcParties = (
  identity?: Identity,
  lcParties?: Parties
) => {
  if (!identity || !lcParties) {
    return [];
  }

  return identityParties(identity, lcParties);
};

// Method to derived identity NEXT role based on:
// - User parties in LOC.
// - LOC responses by each parties.
// Return null if no pending response.
const getNextResponseRoleFromLcParties = (
  identity?: Identity,
  lcParties?: Parties,
  lcResponse?: LCResponse
) => {
  if (!identity || !lcParties || !lcResponse) {
    return null;
  }
  const userParties = getRolesByPartyFromLcParties(identity, lcParties);
  return (
    userParties.find(
      responseByParty(
        key =>
          lcResponse[key as keyof LCResponse] === null ||
          lcResponse[key as keyof LCResponse] === false
      )
    ) ?? null
  );
};

// Method to derived identity LAST role based on:
// - User parties in LOC.
// - LOC responses by each parties.
// Return null if no pending response.
const getLastResponseRoleFromLcParties = (
  identity?: Identity,
  lcParties?: Parties,
  lcResponse?: LCResponse
) => {
  if (!identity || !lcParties || !lcResponse) {
    return null;
  }

  const userParties = getRolesByPartyFromLcParties(identity, lcParties);

  return (
    userParties
      .reverse()
      .find(
        responseByParty(
          key =>
            lcResponse[key as keyof LCResponse] !== undefined &&
            lcResponse[key as keyof LCResponse] !== null
        )
      ) ?? null
  );
};

const LcPropsUtils = {
  getPartyByRoleFromLcParties,
  getRolesByPartyFromLcParties,
  getNextResponseRoleFromLcParties,
  getLastResponseRoleFromLcParties
};

export default LcPropsUtils;
