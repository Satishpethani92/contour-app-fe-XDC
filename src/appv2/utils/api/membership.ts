import { Identity, Membership } from 'src/types';

export const membershipIsBank = (member: Membership | null): boolean =>
  member?.membershipMetadata?.isBank ?? false;

export const membershipIsCorporate = (member?: Membership): boolean =>
  (member && !membershipIsBank(member)) ?? false;

export const membershipPartyIdentity = (member: Membership): Identity =>
  member.party;

export const membershipIdentityByParty =
  (members: Membership[]) => (identity: string) =>
    members.find(it => it.party === identity);

export const membershipIsLcEnabled = (member: Membership | null): boolean =>
  member?.membershipMetadata?.enableLC ?? false;

export const membershipDisplayName = (member: Membership) =>
  member.membershipMetadata?.displayName ?? '';

export const membershipAddress = (member: Membership) =>
  member.membershipMetadata?.address ?? '';

export const membershipLegalName = (member: Membership) =>
  member.membershipMetadata?.aliases?.LEGAL_NAME ?? '';

export const membershipLEI = (member: Membership) =>
  member.membershipMetadata?.aliases?.LEI ?? '';

export const membershipSwiftBIC = (member: Membership) =>
  member.membershipMetadata?.aliases?.SWIFT_BIC ?? '';

export const membershipSwiftBEI = (member: Membership) =>
  member.membershipMetadata?.aliases?.SWIFT_BEI ?? '';

export const membershipIsChildIdentity = (member: Membership): boolean =>
  member.party !== member.parentParty;
