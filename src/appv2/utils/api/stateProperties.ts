/* eslint-disable @typescript-eslint/ban-ts-comment */
import { get } from 'lodash';
import { nameParser } from 'src/app/pipes';
import {
  PartiesAddress,
  StatePropertiesObject,
  StateProperties,
  PartiesMembership,
  UserParty
} from 'src/types';
import { objectEntries } from 'src/appv2/utils/object';

export const props = <T extends StatePropertiesObject>(
  data: T,
  original?: boolean
  //@ts-ignore
) => (original ? data?.originalProps ?? data.props : data.props);

export const propsProperty = <T extends StatePropertiesObject>(
  data: T,
  key: string,
  original?: boolean
) => get(props(data, original), key);

export const propsPartyInfoByParty = <T extends StatePropertiesObject>(
  data: T,
  party: keyof PartiesAddress
) => {
  const { parties, partyAddresses } = props(data);
  const partyIdentity = parties[party];
  const partyAddress = (partyIdentity && partyAddresses[party]) || '';
  return [partyIdentity, partyAddress];
};

export const propsPartiesMembershipList = (data: StateProperties) =>
  nameParser.getActiveMemberships() ?? data?.membershipSnapshot?.memberships;

export const propsPartiesMembership = (data: StateProperties) => {
  const memberships = propsPartiesMembershipList(data);

  return objectEntries({
    ...data?.parties,
    [UserParty.issuingBank]: data?.parties.issuer
  }).reduce((partyInfo, [partyKey, identity]) => {
    if (
      !identity ||
      typeof identity === 'number' ||
      typeof identity === 'boolean'
    ) {
      return partyInfo;
    }
    return {
      ...partyInfo,
      [partyKey]: Array.isArray(identity)
        ? identity.map(
            identityValue =>
              memberships.find(({ party }) => identityValue === party) ?? null
          )
        : memberships.find(({ party }) => identity === party) ?? null
    };
  }, {} as PartiesMembership);
};
