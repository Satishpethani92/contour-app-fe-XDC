import { IModule } from 'redux-dynamic-modules';
import reducer from './slice';
import { IDENTIFIER, AppSliceState } from './common';

const appModule: IModule<AppSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  },
  retained: true
};

export default appModule;
