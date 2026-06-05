import { createAsyncThunk } from '@reduxjs/toolkit';
import { BNOCordappVersion, Identity, Version } from 'src/types';
import { prepareLCForm } from 'src/app/services';
import {
  areFeaturesCompatibleWithAppVersion,
  Feature,
  isVersionCompatible,
  lowestVersion
} from 'src/appv2/utils/version';
import { FormSliceState } from 'src/appv2/components/Form/redux';
import { setBNOCacheStatus } from 'src/appv2/modules/app';
import {
  currentIdentitySelector,
  identityMapSelector,
  IdentitySliceState,
  identityVersionMapSelector
} from 'src/appv2/modules/identity';
import {
  LetterOfCreditSliceState,
  originalLocSelector,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { responseToOptionsState } from '../api/transformOptions';
import {
  DocumentCreditSliceState,
  IDENTIFIER,
  InitialiseAction
} from './common';
import { bnoVersionSelector, formVersionSelector } from './selector';
import { getProductDesignatedVersion } from 'src/appv2/services';
import { BnoProducts } from '../../../enum';
import { setFormCompatibleFeatures, updateFormstate } from './slice';
import { locStateParties } from 'src/appv2/utils/api/locState';

export const setDCCompatibleFeatures = createAsyncThunk<
  void,
  { locVersion?: Version },
  {
    state: FormSliceState &
      IdentitySliceState &
      LetterOfCreditSliceState &
      DocumentCreditSliceState;
  }
>(
  `${IDENTIFIER}/setDCCompatibleFeatures`,
  ({ locVersion }, { dispatch, getState }) => {
    const state = getState();
    const formVersion = formVersionSelector(state);
    const appVersion = locVersion ?? formVersion;
    const compatibleFetures = areFeaturesCompatibleWithAppVersion(
      [Feature.DCApply, Feature.SwiftValidation],
      appVersion
    );
    if (compatibleFetures.length) {
      dispatch(setFormCompatibleFeatures(compatibleFetures));
    }
  }
);

export const determineFormVersion = createAsyncThunk<
  InitialiseAction['payload'],
  {
    locVersion?: Version;
    identities?: Identity[];
    bnoVersions?: BNOCordappVersion | null;
  },
  {
    state: FormSliceState &
      IdentitySliceState &
      LetterOfCreditSliceState &
      DocumentCreditSliceState;
  }
>(
  `${IDENTIFIER}/determineFormVersion`,
  async (
    { locVersion, identities, bnoVersions: defaultBnoVersions },
    { dispatch, getState }
  ) => {
    const state = getState();
    const currentIdentity = currentIdentitySelector(state);
    const partiesVersions = identityVersionMapSelector(state);
    const bnoVersions = bnoVersionSelector(state);
    const originalLoc = originalLocSelector(state);
    const partiesInLoc = originalLoc && locStateParties(originalLoc);
    let version;

    if (!locVersion) {
      const dcProductVersion = (
        bnoVersions || defaultBnoVersions
      )?.contents.find(item => item.product === BnoProducts.DC);
      const bnoVersion = dcProductVersion?.cordappVersion;

      if (bnoVersion) {
        version = bnoVersion;
      } else if (identities) {
        version = lowestVersion(identities, partiesVersions);
      } else {
        version =
          formVersionSelector(state) ??
          (partiesInLoc && lowestVersion(partiesInLoc, partiesVersions)) ??
          (currentIdentity?.party &&
            lowestVersion([currentIdentity.party], partiesVersions));
      }
    } else {
      version = locVersion;
    }

    if (!isVersionCompatible(Feature.SwiftValidation, version)) {
      dispatch(updateFormstate({ hideLengthRestriction: true }));
    } else {
      dispatch(updateFormstate({ hideLengthRestriction: false }));
    }

    dispatch(setDCCompatibleFeatures({ locVersion: version }));
    return { version };
  }
);

export const initialiseFromLoc = createAsyncThunk<
  InitialiseAction['payload'],
  void,
  {
    state: FormSliceState &
      IdentitySliceState &
      LetterOfCreditSliceState &
      DocumentCreditSliceState;
  }
>(`${IDENTIFIER}/initialiseFromLoc`, async (_, { dispatch, getState }) => {
  const state = getState();
  const identityMap = identityMapSelector(state);
  const version = versionSelector(state);
  let bnoVersions = null as BNOCordappVersion | null;

  const { bnoCacheStatus, current, ...options } = await prepareLCForm();
  if (!version) bnoVersions = await getProductDesignatedVersion();

  dispatch(setBNOCacheStatus(bnoCacheStatus));
  dispatch(determineFormVersion({ locVersion: version, bnoVersions }));

  return {
    version,
    options: responseToOptionsState(current, options, identityMap),
    bnoVersions
  };
});
