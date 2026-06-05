import { createSelector } from '@reduxjs/toolkit';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import { objectValues } from 'src/appv2/utils/object';
import { AuditLogEvent, AuditLogEventType } from 'src/types';
import { AuditLogSliceState, IDENTIFIER } from './common';
import { omit } from 'lodash';

export const stateSelector = (state: AuditLogSliceState) => state[IDENTIFIER];

export const auditLogSelector = createSelector(stateSelector, state =>
  state.request.action?.length ? state.response?.content : undefined
);

export const auditLogRequestSelector = createSelector(
  stateSelector,
  state => state.request
);

export const auditLogPageSelector = createSelector(
  auditLogRequestSelector,
  request => (request.action?.length ? request.pageParam : undefined)
);
export const hasFiltersSelector = createSelector(
  auditLogRequestSelector,
  request => {
    if (request) {
      const { status, action, email, fromDate, toDate } = request;
      return !!(
        status ||
        action?.length !== objectValues(AuditLogEvent).length ||
        email?.length ||
        fromDate ||
        toDate
      );
    }
    return false;
  }
);

export const auditLogTotalElementsSelector = createSelector(
  stateSelector,
  state => (state.request.action?.length ? state.response?.totalElements : 0)
);

export const auditLogRequestStatusSelector = createSelector(
  auditLogRequestSelector,
  request => request.status
);

export const auditLogRequestActionSelector = createSelector(
  auditLogRequestSelector,
  (request): AuditLogEventType[] => request.action ?? []
);

export const auditLogDateSelector = createSelector(
  auditLogRequestSelector,
  request =>
    request.fromDate || request.toDate
      ? [
          formatDateTime(request.fromDate, DateTimeFormat.ShortDate),
          formatDateTime(request.toDate, DateTimeFormat.ShortDate)
        ]
      : []
);

export const auditLogRequestSearchSelector = createSelector(
  auditLogRequestSelector,
  request => request.email ?? []
);

export const auditLogAdminUsersSelector = createSelector(
  stateSelector,
  state => state.admins
);

export const auditLogFilterSelector = createSelector(stateSelector, state =>
  omit(state.request, 'pageParam')
);
