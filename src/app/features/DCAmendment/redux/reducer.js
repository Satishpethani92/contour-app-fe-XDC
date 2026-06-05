import { combineReducers } from '@reduxjs/toolkit';

import dcAmendmentDetailReducer from '../Detail/redux/dcAmendmentDetailSlice';

const dcAmendmentReducer = combineReducers({
  detail: dcAmendmentDetailReducer
});

export default dcAmendmentReducer;
