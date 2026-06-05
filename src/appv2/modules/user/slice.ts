import { createSlice } from '@reduxjs/toolkit';
import { fetchCurrentUser, fetchCurrentUserRoles } from './thunk';
import { USER_IDENTIFIER, UserState } from './common';

const initialState: UserState = {
  currentUser: null,
  currentUserRoles: null,
  userRoleList: []
};

const userSlice = createSlice({
  name: USER_IDENTIFIER,
  initialState,
  reducers: {
    resetUser(state) {
      state.currentUser = null;
      state.currentUserRoles = null;
      state.userRoleList = [];
    },
    setCurrentUser(state, { payload }) {
      state.currentUser = { ...state.currentUser, ...payload };
    },
    setCurrentUserRoles(state, { payload }) {
      state.currentUserRoles = payload;
    },
    setUserRoleList(state, { payload }) {
      state.userRoleList = payload;
    }
  },
  extraReducers: builder => {
    builder.addCase(fetchCurrentUser.fulfilled, (state, { payload }) => {
      state.currentUser = payload;
    });
    builder.addCase(fetchCurrentUserRoles.fulfilled, (state, { payload }) => {
      state.userRoleList = payload;
    });
  }
});

export const {
  resetUser,
  setCurrentUser,
  setCurrentUserRoles,
  setUserRoleList
} = userSlice.actions;

export default userSlice.reducer;
