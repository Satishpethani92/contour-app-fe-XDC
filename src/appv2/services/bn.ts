import { makeUrlBuilder } from 'src/appv2/utils/url';
import {
  Membership,
  MembershipRole,
  MemberVersion,
  BNOListPayload,
  BNOObjectPayload
} from 'src/types';
import http from './http';

export type ActiveResponse = {
  lastUpdated: number;
  others: Membership[];
  self: Membership | null;
};

export type MemberVersionResponse = MemberVersion[];

const PATH = '/bn';

const bnUrl = makeUrlBuilder`${PATH}/${'type'}`;

export const getActiveMemberships = () => {
  return http.get<BNOObjectPayload<ActiveResponse>>(bnUrl({ type: 'active' }));
};

export const getActiveBanks = (): Promise<Membership[]> => {
  return getActiveMemberships().then(({ others }) => {
    return others.filter(
      membership => membership.membershipMetadata?.role === MembershipRole.BANK
    );
  });
};

export const getCordaVersions = () => {
  return http.get<BNOListPayload<MemberVersionResponse>>(
    bnUrl({ type: 'cordappVersions' })
  );
};

export async function getMembership() {
  return http.get<Membership>(bnUrl({ type: 'self' }));
}
