import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  getNodeIdentities,
  getNodeIdentityInfo,
  getNodeIdentityHistory,
  getNodeIdentityAdminUsers
} from 'src/appv2/services';
import { createAsyncPaginationThunk } from 'src/store/utils/pagination';
import { userInfoToIdentityAdminUser } from '../api';
import { nodeIdentitiesSelectors } from './adapter';
import { IDENTIFIER, NodeIdentitiesSliceState } from './common';
import { nodeIdentityRawSelector } from './selector';

export const fetchNodeIdentities = createAsyncPaginationThunk(
  IDENTIFIER,
  nodeIdentitiesSelectors,
  getNodeIdentities
);

export const getNodeIdentityDetails = createAsyncThunk(
  `${IDENTIFIER}/fetch/details`,
  async (id: string, { getState }) => {
    const state = getState() as NodeIdentitiesSliceState;
    const identity =
      nodeIdentityRawSelector(id)(state) ?? (await getNodeIdentityInfo(id));
    const events = await getNodeIdentityHistory(id);
    const users = await getNodeIdentityAdminUsers(id);
    return {
      identity,
      events,
      users: users.map(userInfoToIdentityAdminUser)
    };
  }
);
