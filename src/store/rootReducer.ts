// TOOD: deprecated. Move all to "appv2".

import formReducer from 'src/app/components/Form/redux/formSlice';
import dcAmendmentReducer from 'src/app/features/DCAmendment/redux/reducer';
import dcListReducer from 'src/appv2/features/DcList/redux/dcListSlice';
import boleroReducer from 'src/app/features/DP/components/Bolero/slice';
import APListReducer from 'src/app/features/Settings/CompanySettings/ApprovalProcess/redux/approvalProcessSlice';

// TODO: to be remove
export type RootState = {
  form: any;
  dcList: any;
  dcOverview: any;
  dcAmendment: any;
  P2P: any;
  bolero: any;
  apList: any;
};

const rootReducer = {
  form: formReducer,
  dcList: dcListReducer,
  dcAmendment: dcAmendmentReducer,
  bolero: boleroReducer,
  apList: APListReducer
};

export default rootReducer;
