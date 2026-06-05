/* eslint-disable import/prefer-default-export */
import { createAsyncThunk } from '@reduxjs/toolkit';
import { getNodeDetails } from 'src/appv2/services/identities';
import { IDENTIFIER } from './common';

export const fetchNodeDetails = createAsyncThunk(
  `${IDENTIFIER}/fetchNodeDetails`,
  async () => {
    const nodeDetails = await getNodeDetails();
    return nodeDetails;
  }
);
