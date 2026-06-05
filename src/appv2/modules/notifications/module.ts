/* eslint-disable import/prefer-default-export */
import { IModule } from 'redux-dynamic-modules';
import reducer, { IDENTIFIER, NotificationsState } from './slice';

export type NotificationSliceState = {
  [IDENTIFIER]: NotificationsState;
};

const notificationModule: IModule<NotificationSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default notificationModule;
