import { applicationVersion } from 'src/appv2/utils/version';
import { locAppStateVersion } from 'src/appv2/utils/api/locApplicationState';
import {
  locStateFirst,
  locStateParties,
  locStateVersion
} from 'src/appv2/utils/api/locState';
import { locAmendVersion } from 'src/appv2/utils/api/locAmendmentState';
import { presentationStateVersion } from 'src/appv2/utils/api/presentationState';
import { LOCApplicationAggregated, MemberVersion, Membership } from 'src/types';

export const dcVersion = (
  dc: LOCApplicationAggregated,
  currentIdentity: Membership | null,
  cordaVersions: Map<string, MemberVersion>
): string => {
  const firstLoc = locStateFirst(dc.locList);
  let contractVersion;
  if (locAppStateVersion(dc.locApp)) {
    contractVersion = locAppStateVersion(dc.locApp);
  } else if (presentationStateVersion(dc.dpList[0])) {
    contractVersion = presentationStateVersion(dc.dpList[0]);
  } else if (locStateVersion(dc.locList[0])) {
    contractVersion = locStateVersion(dc.locList[0]);
  } else if (locAmendVersion(dc.locAmend[0])) {
    contractVersion = locAmendVersion(dc.locAmend[0]);
  }

  return applicationVersion(
    cordaVersions,
    currentIdentity?.party ?? '',
    firstLoc && locStateParties(firstLoc),
    contractVersion
  );
};
