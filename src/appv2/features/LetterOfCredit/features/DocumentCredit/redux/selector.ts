import { createSelector } from '@reduxjs/toolkit';
import { draft } from 'src/appv2/utils/api/draft';
import {
  locApplicationSelector,
  locEntitySelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { IDENTIFIER, DocumentCreditSliceState } from './common';
import { DcFlowType, DescriptiveStatus } from 'src/types';
import { locIsIssuedOff } from 'src/appv2/utils/api/locAggregated';
import { locAppIsContourApply } from 'src/appv2/utils/api/locApplicationState';

export const stateSelector = (state: DocumentCreditSliceState) =>
  state[IDENTIFIER];

export const locAppSelector = createSelector(
  locApplicationSelector,
  entity => entity
);

export const locAppDraftSelector = createSelector(
  locApplicationSelector,
  entity => entity && draft(entity)
);

export const locAppReferenceSelector = createSelector(
  locApplicationSelector,
  entity => entity?.ref
);

export const formVersionSelector = createSelector(
  stateSelector,
  state => state?.version
);

export const stateUISelector = createSelector(
  stateSelector,
  state => state?.stateUI
);

export const formdataSelector = createSelector(
  stateSelector,
  state => state?.formdata
);

export const formdataDefaultSelector = createSelector(
  stateSelector,
  state => state?.formdataDefault
);

export const formdataSnapshotSelector = createSelector(
  stateSelector,
  state => state?.formdataSnapshot
);

export const optionsSelector = createSelector(
  stateSelector,
  state => state?.options
);

export const templatedataSelector = createSelector(
  stateSelector,
  state => state?.templatedata
);

export const formPartiesSelector = createSelector(
  stateSelector,
  state => state?.formparties
);

export const formStateSelector = createSelector(
  stateSelector,
  state => state?.formstate
);

export const formCommentsSelector = createSelector(
  stateSelector,
  state => state?.formcomment?.draftComments
);

export const formCommentsCancelSelector = createSelector(
  stateSelector,
  state => state?.formcomment?.draftCommentsCancel
);

export const draftCommentSelector = createSelector(
  stateSelector,
  state => state?.formcomment?.draft
);

export const flowDataSelector = createSelector(
  stateSelector,
  state => state?.flowdata
);

export const formTypeSelector = createSelector(
  locAppSelector,
  stateSelector,
  (locApp, state) =>
    locAppIsContourApply(locApp) ? DcFlowType.APPLY : state?.formType
);

export const isApplyDCIssuedOffSelector = createSelector(
  locEntitySelector,
  formTypeSelector,
  (locApp, flowType) => flowType === DcFlowType.APPLY && locIsIssuedOff(locApp)
);

export const formActivityLogsSelector = createSelector(
  stateSelector,
  state => state?.formactivityLogs
);

export const formCompatibleFeaturesSelector = createSelector(
  stateSelector,
  state => state?.formCompatibleFeatures
);
export const bnoVersionSelector = createSelector(
  stateSelector,
  state => state?.bnoVersions
);

export const isStateTerminatedSelector = createSelector(
  stateUISelector,
  stateUI => stateUI?.status === DescriptiveStatus.TERMINATED
);
