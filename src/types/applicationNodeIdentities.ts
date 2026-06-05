import {
  MembershipRoleType,
  NodeIdentityStatusType,
  NodeIdentityActivityTypeType
} from './enum';
import { PaginationResponse } from './applicationCommon';

export type NodeDetails = {
  x500name: string;
  version: string;
};

export type NodeIdentityActivityHistory = {
  date: number;
  type: NodeIdentityActivityTypeType;
};

// TODO integrate with common user model if same
export type NodeIdentityUser = {
  id: string;
  name: string;
  email: string;
};

export type NodeIdentityInfo = {
  address: string;
  clientId: number;
  party: string;
  status: NodeIdentityStatusType;
  isActive: boolean; // mutually exclusive with .isSuspended
  role: MembershipRoleType;
  lei?: string;
  legalName: string;
  swiftBic?: string;
  displayName: string;
  isSuspended: boolean;
};

export type NodeIdentitiesResponse = PaginationResponse<NodeIdentityInfo>;

export type NodeIdentityAdditionalInfo = {
  users: NodeIdentityUser[];
  history: NodeIdentityActivityHistory[];
};
