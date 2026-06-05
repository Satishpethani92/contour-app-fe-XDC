import { IModule } from 'redux-dynamic-modules';
import reducer from './slice';
import { IDENTIFIER, NodeInformationSliceState } from './common';

const NodeInformationModule: IModule<NodeInformationSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default NodeInformationModule;
