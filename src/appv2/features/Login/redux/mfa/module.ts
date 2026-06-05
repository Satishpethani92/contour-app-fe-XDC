import { IModule } from 'redux-dynamic-modules';
import { IDENTIFIER, MfaSliceState } from './common';
import reducer from './slice';

const MfaModule: IModule<MfaSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default MfaModule;
