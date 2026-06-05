import { ActiveStates } from 'src/appv2/utils/status/activeStates';
import { PaginationEntityState } from 'src/store/utils/pagination/type';
import {
  Nullable,
  NodeIdentityInfo,
  NodeIdentityUser,
  NodeIdentityActivityHistory,
  MembershipRoleType
} from 'src/types';

export const IDENTIFIER = 'NodeAdmin.NodeIdentities';

export type PaginationState = {
  page: number;
  size: number;
  totalElements: number;
};

export type NodeIdentitiesInfoUI = {
  clientId: number;
  displayName: string;
  legalName: string;
  status: ActiveStates;
};

export type NodeIdentitiesDetailsUI = NodeIdentitiesInfoUI & {
  address: string;
  role: MembershipRoleType;
  lei?: string;
  swiftBic?: string;
};

export type NodeIdentitiesState = {
  identityUsers?: Nullable<NodeIdentityUser[]>;
  identityEvents?: Nullable<NodeIdentityActivityHistory[]>;
  nodeIdentities: PaginationEntityState<NodeIdentityInfo, NodeIdentitiesInfoUI>;
};

export type NodeIdentitiesSliceState = {
  [IDENTIFIER]: NodeIdentitiesState;
};
