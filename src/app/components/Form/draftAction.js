import { DRAFT_ACTION } from '../../constant/Draft';
import { httpService } from '../../services';
import {
  buildArgs,
  buildDraftComment,
  composePayloadBuilders,
  submitWithIdAndPayload
} from '../../utils/PayloadUtils';

const getDraftId = state => state.form.draftId;

const updateDraft = argsMapper => async (dispatch, getState) => {
  const state = getState();
  const args = await argsMapper(state);
  await submitWithIdAndPayload(
    getState(),
    getDraftId,
    composePayloadBuilders(
      buildDraftComment,
      buildArgs(() => args)
    ),
    httpService.updateDraft
  );
};

const approveDraft = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    getDraftId,
    buildDraftComment,
    httpService.responseDraft
  );
};

const builderRejectDraftPayload = payload => {
  payload.reject = true;
  return payload;
};

const rejectDraft = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    getDraftId,
    composePayloadBuilders(buildDraftComment, builderRejectDraftPayload),
    httpService.responseDraft
  );
};

const deleteDraft = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    getDraftId,
    () => null,
    httpService.deleteDraft
  );
};

export const createDraftActionMap = redirectTo => ({
  [DRAFT_ACTION.VERIFY]: {
    fn: approveDraft,
    redirectTo
  },
  [DRAFT_ACTION.UPDATE]: {
    fn: updateDraft,
    redirectTo
  },
  [DRAFT_ACTION.APPROVE]: {
    fn: approveDraft,
    redirectTo
  },
  [DRAFT_ACTION.REJECT]: {
    fn: rejectDraft,
    redirectTo
  },
  [DRAFT_ACTION.DELETE]: {
    fn: deleteDraft,
    redirectTo
  }
});
