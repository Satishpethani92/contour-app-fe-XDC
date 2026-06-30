/* eslint-disable @typescript-eslint/ban-ts-comment */
import {
  DataWrapper,
  DescriptiveStatus,
  LOCAmendmentState,
  LOCApplicationAggregated
} from 'src/types';
import {
  locStateLatest,
  locStatePartiesMembership,
  locStateRequestingConfirmation
} from 'src/appv2/utils/api/locState';
import {
  locAppFinalized,
  locAppPartiesMembership
} from 'src/appv2/utils/api/locApplicationState';
import {
  locAmendmentIsActive,
  locAmendmentPartiesMembership
} from 'src/appv2/utils/api/locAmendmentState';
import LocAmendUtils from 'src/app/utils/dcAmendment/LocAmendUtils';
import { draftStateId } from 'src/appv2/utils/api/draft';

export const locStatus = (locAggregated: LOCApplicationAggregated) =>
  locAggregated.descriptiveStatus;

export const locHasApplication = (locAggregated: LOCApplicationAggregated) =>
  !!locAggregated.locApp;

export const locIsAmendAndPresentAble = (
  locAggregated: LOCApplicationAggregated
) => {
  if (!locAggregated) {
    return false;
  }

  const isIssuedOrRejected = [
    DescriptiveStatus.ISSUED_AND_ADVISED,
    DescriptiveStatus.ISSUED_AND_REJECTED
  ].some(status => status === locStatus(locAggregated));

  const isLOCAppFinalized = locAggregated.locApp
    ? locAppFinalized(locAggregated.locApp)
    : false;

  const latestLOC = locStateLatest(locAggregated.locList);

  return (
    isIssuedOrRejected &&
    isLOCAppFinalized &&
    !locStateRequestingConfirmation(latestLOC)
  );
};

export const locIsCancelled = (locAggregated: LOCApplicationAggregated) =>
  locStatus(locAggregated) === DescriptiveStatus.CANCELLED;

export const locIsIssuedOff = (locAggregated: LOCApplicationAggregated) =>
  locStatus(locAggregated) === DescriptiveStatus.ISSUED_OFF_CONTOUR;

export const locFirstActionableAmendment = (
  locAggregated: LOCApplicationAggregated
): DataWrapper<LOCAmendmentState> => {
  const sortedAmendments = locAggregated.locAmend.sort(
    (amend1, amend2) =>
      (amend2?._data?.facts?.lastChangedTime ?? Date.now()) -
      (amend1?._data?.facts?.lastChangedTime ?? Date.now())
  );

  const activeAmendments = sortedAmendments.filter(amend =>
    locAmendmentIsActive(amend)
  );

  return (
    activeAmendments.find(amend => LocAmendUtils.hasPartyAction(amend)) ??
    activeAmendments[0] ??
    sortedAmendments[0]
  );
};

export const locPartiesMembership = (locAggregated: LOCApplicationAggregated) =>
  locAppPartiesMembership(locAggregated.locApp) ??
  locAmendmentPartiesMembership(locFirstActionableAmendment(locAggregated)) ??
  locStatePartiesMembership(locStateLatest(locAggregated.locList));

export const locStateObjectByLinearId =
  (locAggregated: LOCApplicationAggregated) => (linearId: string) => {
    const matchingStates = [
      ...locAggregated.locAmend,
      ...locAggregated.locList,
      locAggregated.locApp
    ].filter(
      state =>
        // @ts-ignore
        state._data?.linearId.id === linearId ||
        draftStateId(state as any) === linearId
    );

    return (
      matchingStates.find(state => state?.drafts?.length) ?? matchingStates[0]
    );
  };
