import { IModule } from 'redux-dynamic-modules';
import { DashboardSliceState, IDENTIFIER } from './common';
import reducer from './slice';

const DashboardModule: IModule<DashboardSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default [DashboardModule];
