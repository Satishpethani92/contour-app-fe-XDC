// @deprecated
// use src/appv2/utils/version
import { useSelector } from 'react-redux';
import { cordaVersionMapSelector } from 'src/appv2/modules/identity';
import {
  lowestVersion,
  partiesVersions,
  sortVersions as newSortVersions,
  isVersionCompatible
} from 'src/appv2/utils/version';

const BackwardCompatible = ({ parties, children }) => {
  const cordaVersionMap = useSelector(cordaVersionMapSelector);
  const versions = getVersionsFromMap(parties, cordaVersionMap);
  const sortedVersions = sortVersions(versions);

  return children(sortedVersions[0]);
};

export const getVersionsFromMap = (parties, cordaVersionMap) => {
  return partiesVersions(parties, cordaVersionMap);
};

export const sortVersions = versions => {
  return newSortVersions(versions);
};

export const getLowestCordaVersion = (parties, cordaVersionMap) => {
  return lowestVersion(parties, cordaVersionMap);
};

export const isFeatureAvailable = (
  feature,
  contractVersion,
  partiesVersions
) => {
  const appVersion =
    contractVersion ?? (!!partiesVersions && sortVersions(partiesVersions)[0]);
  return isVersionCompatible(feature, appVersion);
};

export default BackwardCompatible;
