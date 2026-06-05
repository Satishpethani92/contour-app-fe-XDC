import { compose, createSlice } from '@reduxjs/toolkit';

import { AMENDMENT_STATUS } from '../../../../constant/DCAmendment';
import { USER_ROLE } from '../../../../../appv2/constant/User';
import LocAmendUtils from '../../../../utils/dcAmendment/LocAmendUtils';

const initialState = {
  dcAmendment: null,
  locDataOfDCAmendment: null,
  role: USER_ROLE.applicant,
  formName: AMENDMENT_STATUS.VIEW.formName
};

const dcAmendmentDetailSlice = createSlice({
  name: 'dcAmendment/detail',
  initialState,
  reducers: {
    setDcAmendment(state, { payload: { dcAmendment, role } }) {
      state.dcAmendment = dcAmendment;
      state.role = role;
      state.formName = compose(
        LocAmendUtils.convertAmendmentStatusToFormName,
        LocAmendUtils.getAmendmentStatus
      )(dcAmendment);
    },
    setLocDataOfDCAmendment(state, { payload: locDataOfDCAmendment }) {
      state.locDataOfDCAmendment = locDataOfDCAmendment;
    },
    setDcAmendmentActionStatus(state, { payload: nextStatus }) {
      state.formName = nextStatus;
    }
  }
});

export const {
  setDcAmendment,
  setLocDataOfDCAmendment,
  setDcAmendmentActionStatus
} = dcAmendmentDetailSlice.actions;

const dcAmendmentDetailReducer = dcAmendmentDetailSlice.reducer;
export default dcAmendmentDetailReducer;
