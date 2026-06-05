import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { BNOCacheStatus } from 'src/types';
import { startApp, customizeApp, setPublicVersions } from './thunk';
import {
  AppState,
  defaultCustomization,
  defaultSettings,
  IDENTIFIER
} from './common';

const initialState: AppState = {
  initialized: false,
  customization: defaultCustomization,
  settings: defaultSettings
};

const appSlice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    resetCustomization(state) {
      state.customization = defaultCustomization;
    },
    setInitialized(state, { payload }: PayloadAction<boolean>) {
      state.initialized = payload;
    },
    setBNOCacheStatus(state, { payload }: PayloadAction<BNOCacheStatus>) {
      if (!state.bnoCacheStatus?.cacheExpired && payload.cacheExpired) {
        state.bnoCacheStatus = payload;
      }
    },
    setMembershipCacheStatus(
      state,
      { payload }: PayloadAction<BNOCacheStatus>
    ) {
      state.membershipsCacheStatus = payload;
    }
  },
  extraReducers: builder => {
    builder
      .addCase(startApp.fulfilled, (state, { payload }) => {
        state.settings = { ...state.settings, ...payload };
      })
      .addCase(customizeApp.fulfilled, (state, { payload }) => {
        state.customization = payload;
      })
      .addCase(setPublicVersions.fulfilled, (state, { payload }) => {
        state.settings.publicVersions = payload;
      });
  }
});

export const {
  resetCustomization,
  setInitialized,
  setBNOCacheStatus,
  setMembershipCacheStatus
} = appSlice.actions;

export default appSlice.reducer;
