import { IModule } from 'redux-dynamic-modules';
import { AdminsSliceState, IDENTIFIER } from './common';
import reducer from './slice';

const AdminsModule: IModule<AdminsSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default [AdminsModule];
