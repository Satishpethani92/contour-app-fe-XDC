import { IModule } from 'redux-dynamic-modules';
import reducer from './slice';
import { IDENTIFIER, SSOSliceState } from './common';

const SSOModule: IModule<SSOSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default SSOModule;
