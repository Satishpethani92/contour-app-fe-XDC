/* eslint-disable import/prefer-default-export */
import { createAsyncThunk } from '@reduxjs/toolkit';
import { getLastLoginDetails } from 'src/appv2/services/login';
import { IDENTIFIER } from './common';

export const fetchLastLoginDate = createAsyncThunk(
  `${IDENTIFIER}/fetchLastLogin`,
  async () => {
    const { recordedAt } = await getLastLoginDetails();
    return { recordedAt };
  }
);
