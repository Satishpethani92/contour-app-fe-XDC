import { createSelector } from '@reduxjs/toolkit';
import { NotificationsState, IDENTIFIER } from './slice';
import { NotificationSliceState } from './module';

export const notificationStateSelector = (state: NotificationSliceState) =>
  state[IDENTIFIER] as NotificationsState;

export const contourNotificationsSelector = createSelector(
  notificationStateSelector,
  state => state.contour
);

export const nodeAdminNotificationsSelector = createSelector(
  notificationStateSelector,
  state => state.nodeAdmin
);

export const nodeAdminUserRequestsSelector = createSelector(
  nodeAdminNotificationsSelector,
  state => state.adminUserRequests
);
