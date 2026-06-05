import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  getAllCurrentIdentityUsers,
  getCurrentUserIdentities
} from 'src/appv2/services';
import { getMappedSwitchableUserIdentities } from './utils';
import { identityStateSelector } from './selector';
import { IDENTITY_IDENTIFIER, IdentitySliceState } from './common';
import { FEException, Membership, UserInfo } from 'src/types';

export const fetchCurrentUserAllOtherIdentities = createAsyncThunk<
  Membership[],
  void
>(
  `${IDENTITY_IDENTIFIER}/user/fetchCurrentUserAllIdentities`,
  async (_, { getState }) => {
    const { banks, corporates } = identityStateSelector(
      getState() as IdentitySliceState
    );
    const currentUserIdentities = await getCurrentUserIdentities();
    const allIdentities = [...banks, ...corporates];
    return getMappedSwitchableUserIdentities(
      allIdentities,
      currentUserIdentities
    );
  }
);

export const fetchCurrentIdentityAllUsers = createAsyncThunk<UserInfo[], void>(
  `${IDENTITY_IDENTIFIER}/user/fetchCurrentIdentityAllUsers`,
  async (_, { getState, rejectWithValue }) => {
    const { currentIdentity } = identityStateSelector(
      getState() as IdentitySliceState
    );
    if (!currentIdentity)
      return rejectWithValue(FEException.missingCurrentIdentity);
    return getAllCurrentIdentityUsers();
  }
);
