import { isEqual, get } from 'lodash';
import { BNOActiveMembersPayload, Membership } from 'src/types';
import { $expose } from 'Tools';

type PartyMap = {
  [key: string]: { displayName: string; isBank: boolean; isSelf: boolean };
};

class NameParser {
  map: PartyMap;

  parties: Membership[];

  constructor() {
    this.map = {};
    this.parties = [];
  }

  init(membership: BNOActiveMembersPayload) {
    const parties = [...membership.others, membership.self];
    const partyMap: PartyMap = {};

    parties.forEach(party => {
      if (
        party &&
        party.party &&
        party.membershipMetadata &&
        party.membershipMetadata.displayName
      ) {
        const dn = party.party;
        partyMap[dn] = {
          displayName: party.membershipMetadata.displayName,
          isBank: party.membershipMetadata.role === 'BANK',
          isSelf: membership.self.party === party.party
        };
      }
    });
    this.parties = parties;
    this.map = partyMap;
  }

  getActiveMemberships() {
    if (this.parties?.length > 0) {
      return this.parties;
    }
    return undefined;
  }

  getActiveParties() {
    return this.map;
  }

  beautify(member: string) {
    if (get(this.map, member)) {
      return this.map[member].displayName;
    }
    return member;
  }

  isEqual(member1: string, member2: string) {
    return isEqual(member1, member2);
  }
}

/** @deprecated not work once member inactive, use state `membershipSnapshot` instead. */
const nameParser = new NameParser();

$expose('nameParser', nameParser);

export { nameParser };
