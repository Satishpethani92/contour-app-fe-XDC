import { createSelector } from '@reduxjs/toolkit';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import { locApplicationSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { locAppStateIdentityParties } from 'src/appv2/utils/api/locApplicationState';
import { UserParty } from 'src/types';
import { DashboardSliceState, IDENTIFIER } from './common';

export const stateSelector = (state: DashboardSliceState) => state[IDENTIFIER];

export const dashboardBreadcrumsSelector = createSelector(
  stateSelector,
  state => state?.breadcrumbs || []
);

export const overviewUISelector = createSelector(
  stateSelector,
  state => state?.overview
);

export const latestUISelector = createSelector(
  stateSelector,
  state => state?.latest
);

export const originalUISelector = createSelector(
  stateSelector,
  state => state?.original
);

export const amendmentsUISelector = createSelector(
  stateSelector,
  state => state?.amendments || []
);

export const presentationsUISelector = createSelector(
  stateSelector,
  state => state?.presentations || []
);

export const getPresentationsIdsWithSequenceSelector = createSelector(
  presentationsUISelector,
  presentations =>
    (presentations || []).map(presentation => {
      return { id: presentation.id, sequence: presentation.dpSequenceNumber! };
    })
);

export const hasPendingWorkflowSelector = createSelector(
  originalUISelector,
  amendmentsUISelector,
  presentationsUISelector,
  (originalDc, amendments, presentations) =>
    originalDc?.request?.pending ||
    (amendments || []).some(amendment => amendment.request?.pending) ||
    (presentations || []).some(presentation => presentation.request?.pending)
);

export const hasPendingLocWorkflowSelector = createSelector(
  originalUISelector,
  originalDc => originalDc?.request?.pending ?? false
);

export const isCurrentIdentityIssuingBankInLocApp = createSelector(
  locApplicationSelector,
  currentIdentitySelector,
  (locApp, currentIdentity) =>
    currentIdentity &&
    locAppStateIdentityParties(locApp, currentIdentity.party).includes(
      UserParty.issuingBank
    )
);
