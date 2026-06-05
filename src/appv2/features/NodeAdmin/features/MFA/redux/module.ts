import { IModule } from 'redux-dynamic-modules';
import reducer from './slice';
import { IDENTIFIER, MFASliceState } from './common';

const MFAModule: IModule<MFASliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default MFAModule;
