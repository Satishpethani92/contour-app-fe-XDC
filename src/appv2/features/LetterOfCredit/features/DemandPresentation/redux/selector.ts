import { createSelector } from '@reduxjs/toolkit';
import { locStateId } from 'src/appv2/utils/api/locState';
import { presentationStateDraftComments } from 'src/appv2/utils/api/presentationState';
import { parseToValue } from 'src/appv2/components/Currency';
import { FileAttachmentFile } from 'src/appv2/components/Form/FieldFiles';
import { DPFormSliceState, IDENTIFIER } from './common';
import { DemandPresentationFormData, UploadFileFieldPattern } from '../core';

export const stateSelector = (state: DPFormSliceState) => state[IDENTIFIER];

export const getDPParticipantDetailsSelector = createSelector(
  stateSelector,
  state => state.dpParticipantDetails
);

export const getFormDataSelector = createSelector(
  stateSelector,
  state => state?.formData ?? ({} as DemandPresentationFormData)
);

export const getFormDataOriginalSelector = createSelector(
  stateSelector,
  state => state?.formDataOriginal ?? ({} as DemandPresentationFormData)
);

export const getLocEntitySelector = createSelector(
  stateSelector,
  state => state.locEntity
);

export const getLocEntityIdSelector = createSelector(
  getLocEntitySelector,
  loc => locStateId(loc)
);

export const getLocCurrencySelector = createSelector(
  getLocEntitySelector,
  loc => parseToValue(loc?._data?.props.amount || null)[1]
);

export const getDocumentsSelector = createSelector(
  stateSelector,
  state => state.documents
);

export const getDPEntitySelector = createSelector(
  stateSelector,
  state => state.entity
);

export const getDPInfoSelector = createSelector(
  stateSelector,
  state => state.dpInfo
);

export const getPartyChainInfoSelector = createSelector(
  stateSelector,
  state => state.partyChain
);

export const getDPEntityCommentsSelector = createSelector(
  getDPEntitySelector,
  entity => presentationStateDraftComments(entity)
);

export const uploadedFilesSelector = createSelector(
  getFormDataSelector,
  state =>
    Object.entries<FileAttachmentFile[]>(state).filter(entry => {
      const [key, content] = entry;
      return UploadFileFieldPattern.test(key) && (content as any[])?.length;
    })
);

export const formDataHasChangedModeSelector = createSelector(
  stateSelector,
  state => state.formDataDidChange
);

export const confirmationModalSelector = createSelector(
  stateSelector,
  state => state.confirmationModal
);

export const formInternalCommentsSelector = createSelector(
  stateSelector,
  state => state.formComment.comments
);

export const formUserCommentSelector = createSelector(
  stateSelector,
  state => state.formComment.draft
);

export const userActionSelector = createSelector(
  stateSelector,
  state => state.userAction
);

export const formActivityLogsSelector = createSelector(
  stateSelector,
  state => state.formActivityLogs
);

export const formAlertSelector = createSelector(
  stateSelector,
  state => state.formAlert
);

export const backwardsCompatInvoicesSelector = createSelector(
  stateSelector,
  state => state.bwcInvoices
);

export const serviceErrorSelector = createSelector(
  stateSelector,
  state => state.serviceError
);
