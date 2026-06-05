import { IModule } from 'redux-dynamic-modules';
import { MessagesSliceState, IDENTIFIER } from './common';
import reducer from './slice';

const MessagesModule: IModule<MessagesSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default [MessagesModule];
