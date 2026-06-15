import { createSelector } from '@reduxjs/toolkit';
import {
  membershipIsBank,
  membershipIsLcEnabled
} from 'src/appv2/utils/api/membership';
import { IDENTITY_IDENTIFIER, IdentitySliceState } from './common';

export const identityStateSelector = (state: IdentitySliceState) =>
  state[IDENTITY_IDENTIFIER];

export const currentIdentitySelector = createSelector(
  identityStateSelector,
  state => state.currentIdentity
);

export const corporatesIdentitySelector = createSelector(
  identityStateSelector,
  state => state.corporates
);

export const banksIdentitySelector = createSelector(
  identityStateSelector,
  state => state.banks
);

export const identityVersionsSelector = createSelector(
  identityStateSelector,
  state => state.cordaVersions
);

export const identityVersionMapSelector = createSelector(
  identityVersionsSelector,
  versions => new Map(versions.map(version => [version.x500name, version]))
);

export const identityMapSelector = createSelector(
  currentIdentitySelector,
  corporatesIdentitySelector,
  banksIdentitySelector,
  (current, corporates, banks) =>
    [current, ...corporates, ...banks].reduce((map, identity) => {
      if (identity) {
        map.set(identity.party, identity);
      }
      return map;
    }, new Map())
);

export const identityListSelector = createSelector(
  currentIdentitySelector,
  corporatesIdentitySelector,
  banksIdentitySelector,
  (currentIdentity, corporates, banks) => [
    currentIdentity,
    ...corporates,
    ...banks
  ]
);

export const isDCEnabledSelector = createSelector(
  currentIdentitySelector,
  membershipIsLcEnabled
);

export const isCurrentIdentityBankSelector = createSelector(
  currentIdentitySelector,
  membershipIsBank
);

export const currentIdentityDisplayNameSelector = createSelector(
  currentIdentitySelector,
  currentIdentity => currentIdentity?.membershipMetadata?.displayName || ''
);

export const cordaVersionMapSelector = createSelector(
  identityVersionsSelector,
  list => new Map(list.map(it => [it.x500name, it]))
);

export const switchIdentityListSelector = createSelector(
  identityStateSelector,
  state => state?.switcheableIdentityList ?? []
);

export const currentIdentityAllUsersSelector = createSelector(
  identityStateSelector,
  state => state.currentIdentityAllUsers
);
