import compareVersions from 'compare-versions';
import { Identity, MemberVersion, Nullable, Parties, Version } from 'src/types';
import { objectValues } from '../object';
import { FeatureType, featureInformation } from './config';

export const partiesToList = (parties: Parties): Identity[] =>
  objectValues(parties).reduce<Identity[]>((list, party) => {
    if (typeof party === 'boolean' || party === null) {
      return list;
    }
    return Array.isArray(party) ? [...list, ...party] : [...list, party];
  }, []);

export const partyVersion = (
  party: Identity,
  allPartiesVersions: Map<string, MemberVersion>
): Version | undefined => {
  const memberVersion = allPartiesVersions.get(party);
  return memberVersion && memberVersion.cordappVersion;
};

// Support data from partiesFromStates, parties, or participants
export const partiesVersions = (
  parties: Parties | Identity[],
  allPartiesVersions: Map<string, MemberVersion>
): Version[] => {
  const list = Array.isArray(parties) ? parties : partiesToList(parties);
  return list.reduce<Version[]>((versions, party) => {
    const version = partyVersion(party, allPartiesVersions);
    version && versions.push(version);
    return versions;
  }, []);
};

export const sortVersions = (versions: Version[]): Version[] => {
  return versions.sort(compareVersions);
};

export const lowestVersion = (
  parties: Parties | Identity[],
  allPartiesVersions: Map<string, MemberVersion>
): Version => {
  return sortVersions(partiesVersions(parties, allPartiesVersions))[0];
};

// Derives version from contractVersion or parties or login-ed party.
// Empty string to not render any features,
// but do not expect empty string since login-ed party will always available.
export const applicationVersion = (
  allPartiesVersions: Map<string, MemberVersion>,
  party: Identity,
  parties?: Parties | Identity[],
  contractVersion?: Version | null
): Version =>
  contractVersion ??
  (parties && lowestVersion(parties, allPartiesVersions)) ??
  partyVersion(party, allPartiesVersions) ??
  '';

export const isVersionCompatible = (
  feature: FeatureType,
  appVersion?: Nullable<Version>
): boolean => {
  const { operator, version } = featureInformation(feature);
  return !!appVersion && compareVersions.compare(appVersion, version, operator);
};

export const areFeaturesCompatibleWithAppVersion = (
  features: FeatureType[],
  appVersion?: Nullable<Version>
): FeatureType[] => {
  return features.filter(feature => isVersionCompatible(feature, appVersion));
};

export const isPartyCompatibleWithContractVersion = (
  partyX500: Identity,
  contractVersion: Version,
  cordaVersionMap: Map<Identity, MemberVersion>
): boolean => {
  const partyCordaVersion = cordaVersionMap.get(partyX500)?.cordappVersion;
  return contractVersion && partyCordaVersion
    ? compareVersions.compare(partyCordaVersion, contractVersion, '>=')
    : true;
};
