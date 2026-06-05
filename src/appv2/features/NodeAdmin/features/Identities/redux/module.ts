import { IModule } from 'redux-dynamic-modules';
import { IDENTIFIER, NodeIdentitiesSliceState } from './common';
import reducer from './slice';

const NodeIdentitiesModule: IModule<NodeIdentitiesSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default [NodeIdentitiesModule];
