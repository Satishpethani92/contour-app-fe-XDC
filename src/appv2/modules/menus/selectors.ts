import { createSelector } from '@reduxjs/toolkit';

import { MAIN_TAB } from './tabs';
import { membershipIsLcEnabled } from 'src/appv2/utils/api/membership';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import {
  canCurrentUserAccessExportDC,
  canCurrentUserAccessImportDC
} from 'src/appv2/modules/user';
import FeatureToggle from 'src/appv2/featureToggle';

export const mainTabsSelector = createSelector(
  currentIdentitySelector,
  canCurrentUserAccessImportDC,
  canCurrentUserAccessExportDC,
  (currentIdentity, canAccessImportDC, canAccessExportDC) => {
    const tabs = [];
    if (membershipIsLcEnabled(currentIdentity)) {
      if (canAccessImportDC) {
        tabs.push(MAIN_TAB.DC_IMPORT);
      }
      if (canAccessExportDC) {
        tabs.push(MAIN_TAB.DC_EXPORT);
      }
    }
    if (
      membershipIsLcEnabled(currentIdentity) &&
      FeatureToggle.BOLERO &&
      (canAccessImportDC || canAccessExportDC)
    ) {
      tabs.push(MAIN_TAB.BOLERO);
    }
    return tabs;
  }
);
