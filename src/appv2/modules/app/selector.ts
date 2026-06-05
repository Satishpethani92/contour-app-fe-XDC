import { createSelector } from '@reduxjs/toolkit';
import { IDENTIFIER, AppSliceState } from './common';

export const commonAppStateSelector = (state: AppSliceState) =>
  state[IDENTIFIER];

export const isBNOCacheExpiredSelector = createSelector(
  commonAppStateSelector,
  state => Boolean(state.bnoCacheStatus?.cacheExpired)
);

export const bnoCacheLastUpdatedSelector = createSelector(
  commonAppStateSelector,
  state => state.bnoCacheStatus?.cacheLastUpdatedTime
);

export const membershipCacheSelector = createSelector(
  commonAppStateSelector,
  state => state.membershipsCacheStatus
);

export const appIsInitializedSelector = createSelector(
  commonAppStateSelector,
  state => state.initialized
);

export const appSettingsSelector = createSelector(
  commonAppStateSelector,
  state => state.settings
);

export const appCustomizationSelector = createSelector(
  commonAppStateSelector,
  state => state.customization
);
