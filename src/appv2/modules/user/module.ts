import { IModule } from 'redux-dynamic-modules';
import reducer from './slice';
import { USER_IDENTIFIER, UserSliceState } from './common';

const userModule: IModule<UserSliceState> = {
  id: USER_IDENTIFIER,
  reducerMap: {
    [USER_IDENTIFIER]: reducer
  },
  retained: true
};

export default userModule;
