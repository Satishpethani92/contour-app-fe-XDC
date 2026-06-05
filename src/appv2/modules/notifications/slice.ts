import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export const IDENTIFIER = 'Notifications' as const;

export type NotificationsState = {
  nodeAdmin: {
    adminUserRequests: number;
  };
  contour: object;
};

const initialState: NotificationsState = {
  nodeAdmin: {
    adminUserRequests: 0
  },
  contour: {}
};

const notificationSlice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    updateNodeAdminUserRequestsNotification(
      state,
      { payload }: PayloadAction<number>
    ) {
      state.nodeAdmin.adminUserRequests = payload;
    }
  }
});

export const { updateNodeAdminUserRequestsNotification } =
  notificationSlice.actions;

export default notificationSlice.reducer;
