import { IModule } from 'redux-dynamic-modules';
import { IDENTIFIER, TransactionsSliceState } from './common';
import reducer from './slice';

const TransactionsModule: IModule<TransactionsSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default TransactionsModule;
