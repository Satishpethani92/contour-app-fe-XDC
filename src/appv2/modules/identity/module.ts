import { IModule } from 'redux-dynamic-modules';
import reducer from './slice';
import { IDENTITY_IDENTIFIER, IdentitySliceState } from './common';

const identityModule: IModule<IdentitySliceState> = {
  id: IDENTITY_IDENTIFIER,
  reducerMap: {
    [IDENTITY_IDENTIFIER]: reducer
  },
  retained: true
};

export default identityModule;
