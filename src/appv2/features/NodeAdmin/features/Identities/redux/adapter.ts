import { createPaginationAdapter } from 'src/store/utils/pagination';
import { infoToInfoUI } from '../api';
import { NodeIdentitiesState } from './common';

export const nodeIdentitiesAdapter = createPaginationAdapter({
  selectId: ({ raw }) => raw.clientId,
  transformer: infoToInfoUI
});

export const nodeIdentitiesSelectors =
  nodeIdentitiesAdapter.getSelectors<NodeIdentitiesState>(
    state => state.nodeIdentities
  );
