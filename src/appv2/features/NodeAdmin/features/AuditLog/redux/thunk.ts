import { createAsyncThunk } from '@reduxjs/toolkit';
import { auditLogList } from 'src/appv2/services/auditLog';
import { getAllAdminUsers } from 'src/appv2/services/user';
import { AuditLogState, IDENTIFIER } from './common';

export const fetchAuditLog = createAsyncThunk(
  `${IDENTIFIER}/fetchAuditLog`,
  async (_, { getState }) => {
    const state = getState() as { [IDENTIFIER]: AuditLogState };
    const { request } = state[IDENTIFIER];
    const response = await auditLogList(request!);
    return response;
  }
);

export const fetchAllAdminUsers = createAsyncThunk(
  `${IDENTIFIER}/fetchAllAdminUsers`,
  async () => {
    const adminUsers = await getAllAdminUsers();
    return adminUsers;
  }
);
