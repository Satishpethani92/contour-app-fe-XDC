import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  dateTimeToTimestamp,
  formatDateTime,
  startOfDay,
  endOfDay
} from 'src/appv2/utils/moment';
import { objectValues } from 'src/appv2/utils/object';
import {
  AuditLogEvent,
  AuditLogEventType,
  AuditLogRequest,
  AuditLogStatusType,
  PaginationRequestWithParam
} from 'src/types';
import { AuditLogState, IDENTIFIER } from './common';
import { fetchAllAdminUsers, fetchAuditLog } from './thunk';

const initialRequest: PaginationRequestWithParam<AuditLogRequest> = {
  pageParam: {
    page: 1,
    size: 10
  },
  action: objectValues(AuditLogEvent)
};
const initialState: AuditLogState = {
  response: undefined,
  request: initialRequest,
  admins: []
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    setStatusFilter: (
      state,
      { payload }: PayloadAction<AuditLogStatusType | undefined>
    ) => {
      state.request.status = payload;
      state.request.pageParam = initialRequest.pageParam;
    },
    setEventsFilter: (
      state,
      { payload }: PayloadAction<AuditLogEventType[]>
    ) => {
      state.request.action = payload;
    },
    setPage: (state, { payload }: PayloadAction<number>) => {
      state.request.pageParam.page = payload;
    },
    setSize: (state, { payload }: PayloadAction<number>) => {
      state.request.pageParam.size = payload;
    },
    setSearch: (state, { payload }: PayloadAction<string[]>) => {
      state.request.email = payload;
      state.request.pageParam = initialRequest.pageParam;
    },
    setDateRange: (state, { payload }: PayloadAction<string[] | undefined>) => {
      state.request.fromDate = payload?.[0]
        ? dateTimeToTimestamp(formatDateTime(startOfDay(payload?.[0])))
        : undefined;
      state.request.toDate = payload?.[1]
        ? dateTimeToTimestamp(formatDateTime(endOfDay(payload?.[1])))
        : undefined;
      state.request.pageParam = initialRequest.pageParam;
    },
    resetFilters: state => {
      state.request.status = undefined;
      state.request.action = objectValues(AuditLogEvent);
      state.request.email = undefined;
      state.request.fromDate = undefined;
      state.request.toDate = undefined;
      state.request.pageParam = initialRequest.pageParam;
    }
  },
  extraReducers: builder => {
    builder.addCase(fetchAllAdminUsers.fulfilled, (state, { payload }) => {
      state.admins = payload;
    });
    builder.addCase(fetchAuditLog.fulfilled, (state, { payload }) => {
      state.response = payload;
    });
  }
});

const { actions, reducer } = slice;

export const {
  setStatusFilter,
  setEventsFilter,
  setDateRange,
  setSearch,
  setPage,
  resetFilters
} = actions;

export default reducer;
