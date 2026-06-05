import { IModule } from 'redux-dynamic-modules';
import { NodeAdminSliceState, IDENTIFIER } from './common';
import reducer from './slice';

const NodeAdminModule: IModule<NodeAdminSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default NodeAdminModule;
