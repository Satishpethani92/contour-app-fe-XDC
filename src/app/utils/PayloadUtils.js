import { get } from 'lodash';
import { handleAsyncWorkflow } from 'src/appv2/services/draft';

import { httpService } from '../services';

export const buildDraftComment = (payload, state) => {
  if (get(state, 'form.comment')) {
    payload.draftComment = {
      comment: state.form.comment
    };
  }

  return payload;
};

export const buildArgs =
  (argsMapper = EMPTY_OBJECT_FUNCTION) =>
  (payload, state) => {
    payload.args = argsMapper(state);
    return payload;
  };

export const composePayloadBuilders = (...fns) =>
  fns.reduce((f, g) => (payload, state) => f(g(payload, state), state));

export const submitWithIdAndPayload = async (
  state,
  idGetter,
  payloadBuilder,
  submitFn
) => {
  const workflowState = await submitFn.call(
    httpService,
    idGetter(state),
    payloadBuilder({}, state)
  );
  await handleAsyncWorkflow(workflowState);
};

export const EMPTY_OBJECT_FUNCTION = () => ({});
