import { createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getSAMLMetadata, getSAMLStatus } from 'src/appv2/services/sso';
import { responseToState } from '../api/transformSaml';
import {
  IDENTIFIER,
  SSOStateSamlRequest,
  SAMLInformationAction,
  SAMLMetadataAction
} from './common';

export const fetchSaml = createAsyncThunk<SSOStateSamlRequest>(
  `${IDENTIFIER}/fetchSaml`,
  async () => {
    const response = await Promise.all([getSAMLStatus(), getSAMLMetadata()]);
    return responseToState(response);
  }
);

export const sendSaml = createAsyncThunk<
  unknown,
  () => Promise<SAMLInformationAction | SAMLMetadataAction | PayloadAction>
>(`${IDENTIFIER}/sendSaml`, async (service, { dispatch }) => {
  const resultAction = await service();
  dispatch(resultAction);
  return true;
});
