import { Membership, MemberVersion, UserInfo } from 'src/types';

export const IDENTITY_IDENTIFIER = 'identity' as const;

export type IdentityState = {
  currentIdentity: Membership | null;
  corporates: Membership[];
  banks: Membership[];
  cordaVersions: MemberVersion[];
  switcheableIdentityList: Membership[];
  currentIdentityAllUsers: UserInfo[];
};

export type IdentitySliceState = {
  [IDENTITY_IDENTIFIER]: IdentityState;
};
