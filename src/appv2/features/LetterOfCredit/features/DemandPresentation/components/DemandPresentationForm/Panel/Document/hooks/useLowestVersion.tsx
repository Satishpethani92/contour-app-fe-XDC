import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { versionSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { identityVersionMapSelector } from 'src/appv2/modules/identity';
import { presentationStateContractVersion } from 'src/appv2/utils/api/presentationState';
import { sortVersions } from 'src/appv2/utils/version';
import { PresentationDetails } from '../../../../../core';
import { getDPEntitySelector, getFormDataSelector } from '../../../../../redux';

const useLowestVersion = (): string | null | undefined => {
  const lcVersion = useSelector(versionSelector);
  const dp = useSelector(getDPEntitySelector);
  const dpVersion = presentationStateContractVersion(dp);
  const identityVersionMap = useSelector(identityVersionMapSelector);
  const data = useSelector(getFormDataSelector);
  const presentToBank = data[PresentationDetails.nominatedBank];
  const presentThroughBank = data[PresentationDetails.presentThrough];
  return useMemo(() => {
    if (dpVersion) return dpVersion;
    if (!lcVersion) return null;
    const versionsList: string[] = [lcVersion];
    const presentToVersion =
      identityVersionMap &&
      presentToBank &&
      identityVersionMap.get(presentToBank)?.cordappVersion;
    const presentThroughVersion =
      identityVersionMap &&
      presentThroughBank &&
      identityVersionMap.get(presentThroughBank)?.cordappVersion;
    presentToVersion && versionsList.push(presentToVersion);
    presentThroughVersion && versionsList.push(presentThroughVersion);
    return sortVersions(versionsList)[0];
  }, [
    dpVersion,
    identityVersionMap,
    lcVersion,
    presentThroughBank,
    presentToBank
  ]);
};

export default useLowestVersion;
