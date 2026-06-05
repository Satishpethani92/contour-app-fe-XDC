import { createSelector } from '@reduxjs/toolkit';
import { getIdentity } from 'src/appv2/services';
import {
  locIsCancelled,
  locStateObjectByLinearId
} from 'src/appv2/utils/api/locAggregated';
import {
  locNumberOfAmendment,
  locAmendmentIssued
} from 'src/appv2/utils/api/locAmendmentState';
import { locStateId } from 'src/appv2/utils/api/locState';
import { presentationStateId } from 'src/appv2/utils/api/presentationState';
import { isNotEmpty } from 'src/appv2/utils/validation';
import { DcFlowType, DescriptiveStatus, Nullable } from 'src/types';
import { getIdentityDisplayNamefromMembershipSnapshot } from '../api/transform';
import { LetterOfCreditSliceState, IDENTIFIER } from './common';
import {
  locAppIsContourApply,
  locAppType
} from 'src/appv2/utils/api/locApplicationState';

import { draftProperties } from 'src/appv2/utils/api/draft';

export const stateSelector = (state: LetterOfCreditSliceState) =>
  state[IDENTIFIER];

export const locEntitySelector = createSelector(
  stateSelector,
  state => state.entity
);

export const cancellableSelector = createSelector(
  stateSelector,
  state => state.cancellable
);

export const versionSelector = createSelector(
  stateSelector,
  state => state.version
);

export const locCurrentApproversSelector = createSelector(
  stateSelector,
  state => state.entity.currentApprovers
);

export const locApplicationSelector = createSelector(
  stateSelector,
  state => state.entity.locApp
);

export const isLocApplicationOfApplySelector = createSelector(
  stateSelector,
  ({ entity }) => {
    return (
      locAppIsContourApply(entity.locApp) ??
      locAppType(entity.locApp, !!draftProperties(entity.locApp)) ===
        DcFlowType.APPLY ??
      false
    );
  }
);

export const amendmentsSelector = createSelector(
  stateSelector,
  state => state.amendments
);

export const issuedAmendmentsNumbersSelector = createSelector(
  amendmentsSelector,
  allAmendments => {
    const issuedAmendmentsNumber = allAmendments
      .filter(amendment => locAmendmentIssued(amendment))
      .map(amendment => locNumberOfAmendment(amendment));
    return issuedAmendmentsNumber;
  }
);

export const presentationsSelector = createSelector(
  stateSelector,
  state => state.presentations
);

export const originalLocSelector = createSelector(
  stateSelector,
  state => state.originalLoc
);

export const latestLocSelector = createSelector(
  stateSelector,
  state => state.latestLoc
);

export const modalPropsSelector = createSelector(
  stateSelector,
  state => state.incompatibleVersionModalProps
);

export const stateByLinearIdSelector = (linearId: Nullable<string>) =>
  createSelector(stateSelector, state =>
    linearId ? locStateObjectByLinearId(state.entity)(linearId) : undefined
  );

export const presentationByLinearIdSelector = (linearId: Nullable<string>) =>
  createSelector(presentationsSelector, presentations =>
    linearId
      ? presentations.find(dp => presentationStateId(dp) === linearId)
      : undefined
  );

export const locEntityIdSelector = createSelector(
  locEntitySelector,
  locEntity => locEntity.uuid
);

export const isReadySelector = createSelector(
  stateSelector,
  state => state.ready
);

export const savedPresentationDraftSelector = createSelector(
  stateSelector,
  state => state.savedPresentationDraft
);

export const savedPresentationDraftUISelector = createSelector(
  stateSelector,
  state => state.savedPresentationDraftUI
);

export const isCancelledSelector = createSelector(
  locEntitySelector,
  locIsCancelled
);

export const isLocDraftProgressSelector = createSelector(
  locEntitySelector,
  locEntity =>
    locEntity.descriptiveStatus === DescriptiveStatus.DRAFT_IN_PROGRESS
);

export const latestLocIdSelector = createSelector(
  latestLocSelector,
  latestLoc => locStateId(latestLoc)
);

export const originalUISelector = createSelector(
  stateSelector,
  state => state.originalUI
);

export const amendmentUIByIdSelector = (linearId: string) =>
  createSelector(stateSelector, state =>
    state.amendmentsUI.find(({ id }) => id === linearId)
  );

export const presentationUIByIdSelector = (linearId: string) =>
  createSelector(stateSelector, state =>
    state.presentationsUI.find(({ id }) => id === linearId)
  );

export const hasRequestConfirmationDraftSelector = createSelector(
  stateSelector,
  state => !!state.latestUI?.drafting && !state.latestUI?.request?.failed
);

export const hasAmendmentDraftSelector = createSelector(stateSelector, state =>
  state.amendmentsUI.some(
    amendment => amendment.drafting && !amendment.request?.failed
  )
);

export const hasPresentationDraftSelector = createSelector(
  stateSelector,
  state =>
    state.presentationsUI.some(
      presentation => presentation.drafting && !presentation.request?.failed
    ) || !!state.savedPresentationDraftUI
);

export const locPartiesSelector = createSelector(
  stateSelector,
  state => state.partiesInLoc
);

export const currentIdentityDisplayNameFromLocAppSelector = createSelector(
  locApplicationSelector,
  locApp => getIdentityDisplayNamefromMembershipSnapshot(locApp, getIdentity())
);

export const latestLocUISelector = createSelector(
  stateSelector,
  state => state.latestUI
);

export const latestLocOrLocAppSelector = createSelector(
  latestLocSelector,
  locApplicationSelector,
  (latestLoc, locApp) => (isNotEmpty(latestLoc) ? latestLoc : locApp)
);
