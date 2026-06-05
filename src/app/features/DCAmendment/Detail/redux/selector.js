import { createSelector } from '@reduxjs/toolkit';

import { userService } from '../../../../services/user.service';
import LocAmendUtils from 'src/app/utils/dcAmendment/LocAmendUtils';

export const dcAmendmentAndOrDraftSelector = state =>
  state.dcAmendment.detail.dcAmendment;
export const dcAmendmentRoleSelector = state => state.dcAmendment.detail.role;
export const locDataOfDCAmendmentSelector = state =>
  state.dcAmendment.detail.locDataOfDCAmendment;
const dcAmendmentFormNameSelector = state => state.dcAmendment.detail.formName;

const dcAmendmentDraftObjectSelector = createSelector(
  dcAmendmentAndOrDraftSelector,
  LocAmendUtils.getDraftObjFromAndOrDraft
);

export const dcAmendmentRefSelector = createSelector(
  dcAmendmentAndOrDraftSelector,
  andOrDraft => (andOrDraft ? andOrDraft.ref : null)
);

export const dcAmendmentFormStatusSelector = createSelector(
  dcAmendmentFormNameSelector,
  dcAmendmentDraftObjectSelector,
  state => !!state.form.actionToBeConfirmed,
  LocAmendUtils.getFormStatus
);

export const dcAmendmentFooterStatusSelector = createSelector(
  dcAmendmentFormNameSelector,
  dcAmendmentDraftObjectSelector,
  LocAmendUtils.getFooterStatus
);

// TODO: get userService.isMaker from redux
export const dcAmendmentAvailableActionsSelector = createSelector(
  dcAmendmentAndOrDraftSelector,
  dcAmendmentFooterStatusSelector,
  dcAmendmentRoleSelector,
  userService.isMaker,
  LocAmendUtils.getActionsAvailable
);
