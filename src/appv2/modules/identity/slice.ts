import { createSlice } from '@reduxjs/toolkit';
import {
  membershipIsBank,
  membershipIsCorporate
} from 'src/appv2/utils/api/membership';
import {
  fetchCurrentIdentityAllUsers,
  fetchCurrentUserAllOtherIdentities
} from './thunk';
import { IDENTITY_IDENTIFIER, IdentityState } from './common';

const initialState: IdentityState = {
  currentIdentity: null,
  corporates: [],
  banks: [],
  cordaVersions: [],
  switcheableIdentityList: [],
  currentIdentityAllUsers: []
};

const slice = createSlice({
  name: IDENTITY_IDENTIFIER,
  initialState: initialState,
  reducers: {
    setCurrentIdentity(state, { payload: currentIdentity }) {
      state.currentIdentity = currentIdentity;
    },
    setOtherIdentities(state, { payload: otherIdentities }) {
      state.banks = otherIdentities.filter(membershipIsBank);
      state.corporates = otherIdentities.filter(membershipIsCorporate);
    },
    setAllBNCordaVersions(state, { payload: cordaVersions }) {
      state.cordaVersions = cordaVersions;
    },
    setCurrentIdentityAllUsers(state, { payload }) {
      state.currentIdentityAllUsers = payload;
    }
  },
  extraReducers: builder => {
    builder
      .addCase(
        fetchCurrentUserAllOtherIdentities.fulfilled,
        (state, { payload }) => {
          state.switcheableIdentityList = payload;
        }
      )
      .addCase(fetchCurrentIdentityAllUsers.fulfilled, (state, { payload }) => {
        state.currentIdentityAllUsers = payload;
      });
  }
});
const { actions, reducer } = slice;

export const {
  setCurrentIdentity,
  setOtherIdentities,
  setAllBNCordaVersions,
  setCurrentIdentityAllUsers
} = actions;

export default reducer;
