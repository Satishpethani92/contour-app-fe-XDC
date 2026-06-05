import { IModule } from 'redux-dynamic-modules';
import { AdminRolesSliceState, IDENTIFIER } from './common';
import reducer from './slice';

const AdminRolesModule: IModule<AdminRolesSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default [AdminRolesModule];
