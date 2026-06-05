import { Identity, Membership } from 'src/types';

export const getMappedSwitchableUserIdentities = (
  allOtherIdentities: Membership[],
  userIdentities: Identity[]
): Membership[] => {
  return allOtherIdentities.filter(identity =>
    userIdentities.find(userIdentity => userIdentity === identity.party)
  );
};
