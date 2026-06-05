import {
  MembershipRoleType,
  UserKindType,
  UserPropertyKeyType,
  UserCheckerStatusActionType,
  BusinessAccessType,
  ProductType,
  ReportType,
  MemberAliasKey,
  UserAccountStatusType,
  UserPrivilegeType,
  AdminRequestEventType,
  UserSourceType
} from './enum';
import { Identity, Version } from './applicationHelper';
import { Nullable } from './helpers';
import { MFAInfo } from './applicationMfa';

export type Aliases = {
  [MemberAliasKey.LEGAL_NAME]: string;
  [MemberAliasKey.SWIFT_BIC]?: string;
  [MemberAliasKey.SWIFT_BEI]?: string;
  [MemberAliasKey.LEI]?: string;
};

export type MembershipMetadataPayload = {
  address: string;
  aliases: Aliases;
  displayName: string;
  enableGurantee: boolean;
  enableLC: boolean;
  isBank: boolean;
  legalName: string;
  otherIdentifierType: keyof Aliases;
  role: MembershipRoleType;
};

export type Membership = {
  clientId: number;
  membershipMetadata: MembershipMetadataPayload;
  party: Identity;
  validFrom: number;
  validTo: number | null;
  parentParty: Identity;
};

export type MemberVersion = {
  cordappVersion: Version;
  recordedAt: string;
  updatedAt: string;
  x500name: Identity;
};

export type UserProperties = {
  propertyKey: UserPropertyKeyType;
  propertyValue: string;
};

export type CheckerStatus = {
  action: UserCheckerStatusActionType;
  active: boolean;
  checkResult: boolean;
  checkedAt: number;
  checkedBy: string;
  createdBy: string;
  creationTime: number;
  prevObjId: string;
  requestIdentity: Nullable<Identity>;
};

export type InfoDraft<T, U extends AdminRequestEventType> = {
  actionable: boolean;
  requestIdentity: Nullable<Identity>;
  draftEvent: U;
  draft: T;
};

export type UserRoleInfoDraft = InfoDraft<UserRoleInfo, 'EDIT_LDAP_GROUP'>;

export type UserRoleInfo = {
  active: boolean;
  authzMatrixEditing: boolean;
  builtin: boolean;
  businessAccess: BusinessAccessType[];
  clientAuthzEditing: boolean;
  description: string;
  entsAccess: Identity[] | Identity;
  fxrateEditing: boolean;
  id: string;
  isSuperAdmin: boolean;
  ldapGroup: string;
  name: string;
  productAccess: ProductType[];
  reportAccess: ReportType[];
  roleEditing: boolean;
  roleEnabled: boolean;
  status: CheckerStatus;
  userCount: number;
  userEditing: boolean;
  drafts: Nullable<UserRoleInfoDraft[]>;
};

export type UserRolesInfo = Omit<
  UserRoleInfo,
  | 'id'
  | 'ldapGroup'
  | 'name'
  | 'roleEnabled'
  | 'status'
  | 'description'
  | 'userCount'
  | 'drafts'
>;

export type UserInfoDraft =
  | InfoDraft<UserInfo, 'INVITE_USER'>
  | InfoDraft<UserInfo, 'EDIT_USER'>
  | InfoDraft<MFAInfo, 'MFA_RESET'>;

export type UserInfo = {
  accountEnabled: boolean;
  accountLocked: boolean;
  actionEmailEnabled: boolean;
  activeRoleIds: string[];
  allowedRetries: number;
  contactCountryCode: string;
  contactNumber: string;
  displayName: string;
  email: string;
  id: string;
  informationEmailEnabled: boolean;
  kind: UserKindType;
  newUser: boolean;
  password: string;
  properties: UserProperties[];
  roles: string[];
  rolesId: string[];
  scopedId: string;
  staffId: string;
  username: string;
  pendingOnboarding: boolean;
  userSource: UserSourceType;
  userType: UserPrivilegeType[];
  status: CheckerStatus;
  userStatus: UserAccountStatusType;
  lastActivityTime: number;
  drafts: Nullable<UserInfoDraft[]>;
};

/** @deprecated */
export type SamlUserInfo = {
  actionEmailEnabled: boolean;
  displayName: string;
  email: string;
  id: string;
  informationEmailEnabled: boolean;
  properties: UserProperties[];
  roles: UserRoleInfo[];
  scopedId: string;
  status: CheckerStatus;
  username: string;
};

export type BNOCacheStatus = {
  cacheLastUpdatedTime: number;
  cacheExpired: boolean;
};

export type BNOListPayload<T> = BNOCacheStatus & {
  contents: T[] | null;
};

export type BNOObjectPayload<T> = BNOCacheStatus & T;

export type BNOActiveMembersPayload = {
  others: Membership[];
  self: Membership;
};

export type AdminRequest<T> = {
  originalId: string;
  requestId: string;
  requestedDate: number;
  event: AdminRequestEventType;
  draft: T;
};

export type AdminRoleRequest = AdminRequest<UserRoleInfo>;

export type AdminUserRequest = AdminRequest<UserInfo>;

export type GetUsersApiParams = {
  keyword?: string;
  roleid?: string;
  status?: string;
};

export type PatchUserRolesApiParams = { add: string[]; remove: string[] };

export type CurrentIdentityUserRolesApiParams = { draft: boolean };

export type AddAdminUserPayload = {
  emails: string[];
  roles: string[];
};

export type AddAdminUserResponse = {
  successCount: number;
  totalCount: number;
  unsuccessfulRequests: string[];
};

export type EditAdminRolePayload = Partial<{
  ldapGroup: string;
  name: Nullable<string>;
  descriptiom: Nullable<string>;
  businessAccess: BusinessAccessType[];
  productAccess: ProductType[];
}>;
