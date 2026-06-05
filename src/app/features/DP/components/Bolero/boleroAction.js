import { get } from 'lodash';

import { createDraftActionMap } from '../../../../components/Form/draftAction';
import { updateField } from '../../../../components/Form/redux/formSlice';
import { BOLERO_ACTION, BOLERO_FORM_STATUS } from '../../../../constant/Bolero';
import { httpService } from '../../../../services';

import { setBoleroFormStatus } from './slice';

const submitWithIdAndPayload = async (state, idGetter, mapper, submitFn) => {
  const payload = {
    args: mapper(state)
  };

  await submitFn.call(httpService, idGetter(state), payload);
};

const getValue = (obj, key) => {
  const value = get(obj, key);
  return value === '' || value === null ? undefined : value;
};

export const buildBoleroDocId = state => ({
  originatorRID: getValue(state, 'form.formData.detail.documentOriginRID'),
  generalDocID: getValue(state, 'form.formData.detail.generalID'),
  version: getValue(state, 'form.formData.detail.version')
});

export const buildBoleroManagementPayload = state => ({
  bblDocId: buildBoleroDocId(state)
});

export const buildBoleroManagementPayloadForSwitchToPaper = state => ({
  bblDocId: buildBoleroDocId(state),
  instructionToCarrier: getValue(
    state,
    'form.formData.detail.switchToPaperInstructionsToCarrier'
  )
});

export const buildBoleroManagementPayloadForSurrender = state => ({
  bblDocId: buildBoleroDocId(state),
  instructionToCarrier: getValue(
    state,
    'form.formData.detail.surrenderInstructionsToCarrier'
  )
});

const moveToSwitchToPaperInput = () => dispatch => {
  dispatch(setBoleroFormStatus(BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_INPUT));
};
const moveToSurrenderInput = () => dispatch => {
  dispatch(setBoleroFormStatus(BOLERO_FORM_STATUS.BOL_SURRENDER_INPUT));
};
const moveToNameHolderToOrder = () => (dispatch, getState) => {
  const state = getState();
  dispatch(
    setBoleroFormStatus(BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_INPUT)
  );
  dispatch(
    updateField({
      fieldSetName: 'detail',
      fieldName: 'toOrderRID',
      value: state.view.myRID
    })
  );
};
const backToActiveView = () => dispatch => {
  dispatch(setBoleroFormStatus(BOLERO_FORM_STATUS.BOL_ACTIVE));
};
const switchToPaper = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    () => {},
    buildBoleroManagementPayloadForSwitchToPaper,
    httpService.switchBoleroToPaper
  );
};
const surrender = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    () => {},
    buildBoleroManagementPayloadForSurrender,
    httpService.surrenderBolero
  );
};
const nameHolderToOrder = () => async (dispatch, getState) => {
  await submitWithIdAndPayload(
    getState(),
    () => {},
    buildBoleroManagementPayload,
    httpService.nameBoleroHolderToOrder
  );
};

const BOLERO_LIST_PATH = '/ui/bolero';
const boleroDraftActionMap = createDraftActionMap(BOLERO_LIST_PATH);

export const boleroActionMap = {
  ...boleroDraftActionMap,
  [BOLERO_ACTION.MOVE_TO_SWITCH_TO_PAPER_INPUT]: {
    fn: moveToSwitchToPaperInput
  },
  [BOLERO_ACTION.MOVE_TO_SURRENDER_INPUT]: {
    fn: moveToSurrenderInput
  },
  [BOLERO_ACTION.MOVE_TO_NAME_HOLDER_TO_ORDER]: {
    fn: moveToNameHolderToOrder
  },
  [BOLERO_ACTION.BACK_TO_ACTIVE_VIEW]: {
    fn: backToActiveView
  },
  [BOLERO_ACTION.SWITCH_TO_PAPER]: {
    fn: switchToPaper,
    redirectTo: BOLERO_LIST_PATH
  },
  [BOLERO_ACTION.SURRENDER]: {
    fn: surrender,
    redirectTo: BOLERO_LIST_PATH
  },
  [BOLERO_ACTION.NAME_HOLDER_TO_ORDER]: {
    fn: nameHolderToOrder,
    redirectTo: BOLERO_LIST_PATH
  }
};
