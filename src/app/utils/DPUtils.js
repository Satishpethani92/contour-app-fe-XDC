import { identityDPParties } from 'src/appv2/utils/api/utils';
import { userService } from 'src/app/services';
import { presentationStateLastChangedParty } from 'src/appv2/utils/api/presentationState';

import { DP_PRESENT_DIRECTION } from '../constant/DP';
import {
  USER_ROLE,
  USER_TYPE,
  USER_TYPE_DP_ROLE
} from '../../appv2/constant/User';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { PresentationStatus, UserParty } from 'src/types/enum';
import { DPPartiesCompatModeOrdering } from 'src/types/mapping';
import { stateParties } from 'src/appv2/utils/api/presentationState';
import StateUtils from 'src/appv2/utils/StateUtils';

const getLastChangedRole = dp =>
  getLastResponseRoleFromDP(dp, presentationStateLastChangedParty(dp));

const getBackwardCompatPresentDirection = dp => {
  const lastChangedRole = getUserRolesFromDp(
    dp,
    presentationStateLastChangedParty(dp)
  );
  const currentHolderRole = getUserRolesFromDp(dp, dp?._data?.currentHolder);
  const lastChangedRoleOrder = DPPartiesCompatModeOrdering[lastChangedRole[0]];
  const currentHolderRoleOrder =
    DPPartiesCompatModeOrdering[currentHolderRole[0]];

  if (
    lastChangedRoleOrder !== undefined &&
    currentHolderRoleOrder !== undefined
  ) {
    if (currentHolderRoleOrder > lastChangedRoleOrder) {
      return DP_PRESENT_DIRECTION.FORWARD;
    } else if (currentHolderRoleOrder < lastChangedRoleOrder) {
      return DP_PRESENT_DIRECTION.RETURN;
    }
  }

  return null;
};

const getForwardCompatPresentDirection = dp => {
  const currentHolder = dp?._data?.currentHolder;
  const previousHolder = dp?._data?.previousHolder;
  const dpChain = [...dp?._data?.dpChain];

  // Remove currentHolder from dpChain.
  dpChain.splice(dpChain.indexOf(currentHolder), 1);

  // If previousHolder exists in dpChain means FORWARD else RETURN.
  return dpChain.includes(previousHolder)
    ? DP_PRESENT_DIRECTION.FORWARD
    : DP_PRESENT_DIRECTION.RETURN;
};

const getPresentDirectionFromHistory = (currentDP, previousDP) => {
  const version = currentDP._data?.contractVersion;
  if (version && isVersionCompatible(Feature.ImportExportSplit, version)) {
    return currentDP?._data?.dpChain?.length <
      previousDP?._data?.dpChain?.length
      ? DP_PRESENT_DIRECTION.RETURN
      : DP_PRESENT_DIRECTION.FORWARD;
  }
  return getBackwardCompatPresentDirection(currentDP);
};

const getPresentDirection = dp => {
  const version = dp._data?.contractVersion;
  return version && isVersionCompatible(Feature.ImportExportSplit, version)
    ? getForwardCompatPresentDirection(dp)
    : getBackwardCompatPresentDirection(dp);
};

const getIdentityByUserRole = (dp, userRole) => {
  if (!userRole || !dp?._data) {
    return null;
  }

  return stateParties(dp)[userRole];
};

const getUserRolesFromDp = (dp, userIdentity) => {
  if (!userIdentity || !dp?._data) {
    return [];
  }

  const issuer = dp?._data?.loc?._data?.partiesFromStates?.issuer;
  const nominated = dp?._data?.nominatedBank;

  // DEVNOTE: DemandPresentationState `contractVersion` added on 7.0.0.
  // All contract below 7.0.0, will be null.
  const dpContractVersion = dp?._data?.contractVersion;

  // Allow nominatedBank step on supported version or issuer different from nominated bank.
  const allowNominated =
    isVersionCompatible(Feature.ImportExportSplit, dpContractVersion) ||
    issuer !== nominated;

  // manually build DP parties.
  const parties = {
    applicant: dp?._data?.loc?._data?.partiesFromStates?.applicant,
    beneficiary: dp?._data?.loc?._data?.partiesFromStates?.beneficiary,
    issuer: dp?._data?.loc?._data?.partiesFromStates?.issuer,
    confirmingBank: dp?._data?.loc?._data?.partiesFromStates?.confirmingBank,
    nominatedBanks: allowNominated ? dp?._data?.nominatedBank : null,
    presentingBank: dp?._data?.presentedThrough
  };

  return identityDPParties(userIdentity, parties);
};

const getCurrentRoleFromDP = (dp, userIdentity) => {
  if (!userIdentity || !dp) {
    return null;
  }

  // Beneficiary draft.
  if (!!dp?.drafts && !dp?._data) {
    return USER_ROLE.beneficiary;
  }

  const userParties = getUserRolesFromDp(dp, userIdentity);
  const userAvailableParties =
    userService.getUserType() === USER_TYPE.adviser
      ? USER_TYPE_DP_ROLE
      : userService.getUserRoles();

  return userAvailableParties.reduce(
    (currentParty, party) =>
      userParties.includes(party) ? party : currentParty,
    userService.currentRole
  );
};

const getNextResponseRoleFromDP = (dp, identity) => {
  // Beneficiary draft.
  // DEVNOTE: DPService.getDPAndDocuments manually initialise _data, so required more check to determine draft.
  if (!!dp?.drafts && dp?._data?.currentHolder === undefined) {
    return USER_ROLE.beneficiary;
  }

  const nextIdentity = identity ?? dp?._data?.currentHolder;
  const nextParties = getUserRolesFromDp(dp, nextIdentity);
  const identityChain = dp?._data?.dpChain.filter(
    identity => identity === nextIdentity
  );
  return nextParties[identityChain?.length - 1] ?? null;
};

const getLastResponseRoleFromDP = (dp, identity) => {
  const lastIdentity = identity ?? dp?._data?.previousHolder;
  const lastParties = getUserRolesFromDp(dp, lastIdentity);
  const dpDirection = getPresentDirection(dp);

  // Identity only has 1 role
  if (lastParties.length === 1) {
    return lastParties[0];
  }

  const identityChain = (dp?._data?.dpChain ?? []).filter(
    identity => identity === lastIdentity
  );
  const lastIndex = identityChain.length - 1;
  // In FORWARD case, party role should be index before last.
  // IN RETURN case, party role should be index after last.
  const lastPartyIndex =
    dpDirection === DP_PRESENT_DIRECTION.FORWARD
      ? lastIndex - 1
      : lastIndex + 1;

  return lastParties[lastPartyIndex < 0 ? 0 : lastPartyIndex] ?? null;
};

const hasPartyAction = dp => {
  const isTerminated = StateUtils.isStateTerminated(dp);
  const isCancelled = dp._data?.status === PresentationStatus.Cancelled;

  if (isCancelled || isTerminated) return false;

  // Beneficiary draft.
  if (!!dp?.drafts && !dp?._data) {
    return true;
  }

  const identity = userService.identity;
  const identityRole = getCurrentRoleFromDP(dp, identity);
  const nextResponseRole = getNextResponseRoleFromDP(dp);
  const mainRole = userService.getCurrentRole();
  const isCurrentHolder = dp?._data?.currentHolder && identityRole;
  const nominatedBankRoles = [
    UserParty.availableWithBank,
    UserParty.nominatedBank
  ];
  const nextRoleIsNominatedBank = nominatedBankRoles.includes(nextResponseRole);
  const roleIsNominatedBank = nominatedBankRoles.includes(identityRole);
  const isCurrentRoleNextResponse = nextRoleIsNominatedBank
    ? roleIsNominatedBank
    : identityRole === nextResponseRole;
  const hasAction = isCurrentHolder && isCurrentRoleNextResponse;

  // To not to enable action for advising bank view if issuing & Advising bank is same.
  if (
    nextResponseRole === [USER_ROLE.issuingBank] &&
    hasAction &&
    mainRole !== [USER_ROLE.issuingBank]
  ) {
    return false;
  }

  return hasAction;
};

const DPUtils = {
  getLastChangedRole,
  getPresentDirection,
  getPresentDirectionFromHistory,
  getIdentityByUserRole,
  getUserRolesFromDp,
  getCurrentRoleFromDP,
  getNextResponseRoleFromDP,
  getLastResponseRoleFromDP,
  hasPartyAction
};

export default DPUtils;
