import { IModule } from 'redux-dynamic-modules';
import reducer from './slice';
import { IDENTIFIER, AccountOverviewSliceState } from './common';

const AccountOverviewModule: IModule<AccountOverviewSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default AccountOverviewModule;
