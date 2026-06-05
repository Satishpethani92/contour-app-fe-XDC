import { createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getMFAStatus } from 'src/appv2/services/mfa';
import { IDENTIFIER } from './common';

export const fetchMfaSetUserAccess = createAsyncThunk(
  `${IDENTIFIER}/fetchMfaSetUserAccess`,
  async () => {
    const statusResponse = await getMFAStatus();
    return {
      status: statusResponse
    };
  }
);

export const sendMfa = createAsyncThunk<null, () => Promise<PayloadAction>>(
  `${IDENTIFIER}/sendMfa`,
  async (service, { dispatch }) => {
    await service();
    dispatch(fetchMfaSetUserAccess());
    return null;
  }
);

export default fetchMfaSetUserAccess;
