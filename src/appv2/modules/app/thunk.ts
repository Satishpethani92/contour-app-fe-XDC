/* eslint-disable @typescript-eslint/no-extra-semi */
import { createAsyncThunk } from '@reduxjs/toolkit';
import { getActiveMemberships, getCordaVersions } from 'src/appv2/services/bn';
import {
  getSiteSettings,
  getSiteCustomization,
  logout,
  getPublicVersions
} from 'src/appv2/services';
import { nameParser } from 'src/app/pipes';
import { ExceptionMessage } from 'src/types';
import { getOldestExpiredCache } from 'src/appv2/utils/api/bno';
import {
  IDENTIFIER,
  defaultCustomization,
  defaultSettings,
  AppSliceState
} from './common';
import { objectEntries } from 'src/appv2/utils/object';
import { persistMembershipData, resetApplication } from './utils';
import {
  setInitialized,
  setBNOCacheStatus,
  setMembershipCacheStatus
} from './slice';
import { fetchCurrentUserRoles } from '../user';
import {
  fetchCurrentIdentityAllUsers,
  fetchCurrentUserAllOtherIdentities,
  IdentitySliceState,
  identityStateSelector,
  setAllBNCordaVersions,
  setCurrentIdentity,
  setOtherIdentities
} from '../identity';
import { appSettingsSelector, membershipCacheSelector } from './selector';
import { customizeApplicationTitle } from 'src/appv2/utils/browser';
import i18n from 'src/app/i18n';
import {
  CONTOUR_USER_EMAIL,
  CONTOUR_USER_LANGUAGE,
  CONTOUR_VERSION
} from 'src/appv2/services/storage/keys';
import { sessionAppStorage } from 'src/appv2/services/storage';

export const startApp = createAsyncThunk(`${IDENTIFIER}/start`, () =>
  getSiteSettings().then(response =>
    objectEntries(response).reduce(
      (seed, [key, value]) =>
        typeof value === 'boolean' || value
          ? {
              ...seed,
              [key]: value
            }
          : seed,
      defaultSettings
    )
  )
);
export const setPublicVersions = createAsyncThunk(
  `${IDENTIFIER}/setPublicVersions`,
  async () => getPublicVersions()
);

export const customizeApp = createAsyncThunk(`${IDENTIFIER}/customize`, () =>
  getSiteCustomization().then(response =>
    objectEntries(response).reduce(
      (seed, [key, value]) =>
        typeof value === 'boolean' || value
          ? {
              ...seed,
              [key]: key === 'logo' ? `data:image/png;base64,${value}` : value
            }
          : seed,
      defaultCustomization
    )
  )
);

export const loadUserData = createAsyncThunk(
  `${IDENTIFIER}/initializeUserData`,
  async (_, { dispatch }) => {
    const { self, others, ...membershipsCacheStatus } =
      await getActiveMemberships();

    dispatch(setMembershipCacheStatus(membershipsCacheStatus));
    dispatch(setCurrentIdentity(self));
    dispatch(setOtherIdentities(others));
    return { self, others, membershipsCacheStatus };
  }
);

export const loadInitialDataForApp = createAsyncThunk<
  void,
  void,
  {
    state: AppSliceState & IdentitySliceState;
  }
>(
  `${IDENTIFIER}/initialize`,
  async (_, { dispatch, getState, rejectWithValue }) => {
    const {
      banks,
      corporates,
      currentIdentity: self
    } = identityStateSelector(getState());
    const membershipsCacheStatus = membershipCacheSelector(getState());
    const { cordappVersion } = appSettingsSelector(getState());
    dispatch(setInitialized(false));
    try {
      if (!self) {
        return rejectWithValue(ExceptionMessage.unregisteredUser);
      }

      const { contents: versions, ...versionsCacheStatus } =
        await getCordaVersions();

      /** @todo legacy */
      nameParser.init({ others: [...banks, ...corporates], self });

      self && persistMembershipData(self);

      dispatch(setAllBNCordaVersions(versions));
      dispatch(fetchCurrentIdentityAllUsers());

      const sessionVersion = sessionAppStorage.getItem(CONTOUR_VERSION);
      const parsedVersion = cordappVersion.replace(/[.-]/g, '');
      if (!sessionVersion || sessionVersion !== parsedVersion) {
        sessionAppStorage.setItem(CONTOUR_VERSION, parsedVersion);
      }

      const expiredCache = membershipsCacheStatus
        ? getOldestExpiredCache(membershipsCacheStatus, versionsCacheStatus)
        : versionsCacheStatus;
      expiredCache && dispatch(setBNOCacheStatus(expiredCache));
    } finally {
      dispatch(setInitialized(true));
      customizeApplicationTitle(
        i18n.t('common.label.contour', {
          productName: process.env.PRODUCT_NAME
        }),
        self?.membershipMetadata?.displayName ?? ''
      );
    }
  }
);

export const setAndloadIdentityRelatedDetails = createAsyncThunk<
  void,
  void,
  {
    state: AppSliceState & IdentitySliceState;
  }
>(
  `${IDENTIFIER}/initializeAfterIdentitySwitch`,
  async (_, { dispatch, getState }) => {
    /* const { self, others } = await getActiveMemberships() */
    const {
      banks,
      corporates,
      currentIdentity: self
    } = identityStateSelector(getState());

    /** @todo legacy */
    nameParser.init({ others: [...banks, ...corporates], self: self! });

    self && persistMembershipData(self);
    dispatch(customizeApp());
    dispatch(fetchCurrentUserAllOtherIdentities());
    await dispatch(fetchCurrentUserRoles());
    dispatch(fetchCurrentIdentityAllUsers());
  }
);

export const logoutApp = createAsyncThunk(`${IDENTIFIER}/logout`, () =>
  logout().then(() => {
    [CONTOUR_USER_EMAIL, CONTOUR_USER_LANGUAGE, CONTOUR_VERSION].forEach(key =>
      sessionAppStorage.removeItem(key)
    );
    resetApplication();
  })
);
