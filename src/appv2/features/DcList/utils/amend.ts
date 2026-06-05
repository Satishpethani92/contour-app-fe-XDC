import { get } from 'lodash';
import {
  DC_AMENDMENT_ACCEPTANCE,
  AMENDMENT_STATUS
} from '../../../../app/constant/DCAmendment';
import LocAmendUtils from '../../../../app/utils/dcAmendment/LocAmendUtils';
import DraftUtils from 'src/appv2/utils/DraftUtils';
import { userService } from 'src/app/services/user.service';
import { draftStatus } from 'src/appv2/utils/api/draft';

import StateUtils from 'src/appv2/utils/StateUtils';
import { countStatus } from './countStatus';
import { findFirstActableLocAmendActionObj } from './findFirstActableLocAmendActionObj';
import {
  AmendmentStatusMap,
  CurrentApproverState,
  DataWrapper,
  LOCAmendmentState,
  LOCApplicationAggregated
} from 'src/types';

/**
 * LC AMENDMENT
 */
export const getLocAmendActionObj = (
  locAmend: DataWrapper<LOCAmendmentState>,
  currentApprovers: CurrentApproverState,
  currentUser: any,
  entity: LOCApplicationAggregated,
  isCancelled?: boolean
) => {
  let hasAction, draftStatusVal, draftId, lastUpdatedTime;
  const isTerminated = StateUtils.isStateTerminated(locAmend);
  const status = isTerminated
    ? AMENDMENT_STATUS.TERMINATED.key
    : isCancelled
    ? AMENDMENT_STATUS.CANCELLED.key
    : LocAmendUtils.getAmendmentStatus(locAmend);

  const hasPartyAction = !isCancelled && LocAmendUtils.hasPartyAction(locAmend); // isTerminated is already considered inside LocAmendUtils
  if (get(locAmend, 'drafts[0]')) {
    // const validatedBy = get(locAmend, 'drafts[0].action.validatedBy')
    draftId = get(locAmend, 'drafts[0].action.id');
    draftStatusVal = hasPartyAction && draftStatus(entity, locAmend);
    hasAction =
      !isTerminated &&
      hasPartyAction &&
      DraftUtils.hasDraftAction(
        currentApprovers,
        currentUser,
        locAmend?.drafts?.[0]._data.amendmentId?.id ||
          locAmend?.drafts?.[0]._data?.linearId?.id
      );
    lastUpdatedTime = get(locAmend, 'drafts[0].action.lastChangedTime');
  } else {
    hasAction =
      !isCancelled && !isTerminated && userService.isMaker() && hasPartyAction;
    lastUpdatedTime = get(locAmend, '_data.facts.lastChangedTime');
  }

  return {
    locAmend,
    status,
    hasPartyAction,
    hasAction,
    draftStatus: draftStatusVal,
    draftId,
    isActive: get(locAmend, 'drafts[0]') || LocAmendUtils.isActive(locAmend),
    lastUpdatedTime,
    isTerminated
  };
};

export const getLocAmendStatus = (
  locAmendIdMap: AmendmentStatusMap,
  locAmendList: DataWrapper<LOCAmendmentState>[],
  currentApprovers: CurrentApproverState,
  currentUser: any,
  isCancelled: boolean,
  entity: LOCApplicationAggregated
) => {
  if (
    (locAmendIdMap &&
      Array.isArray(locAmendIdMap.amendmentList) &&
      locAmendIdMap.amendmentList.length > 0) ||
    locAmendList.length > 0
  ) {
    const { locAmend, ...statusProps } = findFirstActableLocAmendActionObj(
      locAmendList,
      currentApprovers,
      currentUser,
      entity,
      isCancelled
    );
    const acceptedAmendments = locAmendIdMap.acceptedAmendments ?? [];
    const rejectedAmendments = locAmendIdMap.rejectedAmendments ?? [];
    const discardedAmendments = locAmendIdMap.discardedAmendments ?? [];
    const activeAmendments = locAmendIdMap.activeAmendments ?? [];
    const issuedOffContourAmendments =
      locAmendIdMap.issuedOffContourAmendments ?? [];

    const nonTerminatedAmendments = locAmendList.filter(
      it => !StateUtils.isStateTerminated(it)
    );
    const terminatedAmendments = locAmendList.filter(it =>
      StateUtils.isStateTerminated(it)
    );
    const acceptedAmendmentsVisible = acceptedAmendments.filter(idObj =>
      nonTerminatedAmendments.find(
        it => LocAmendUtils.getLinearId(it) === idObj.id
      )
    );
    const rejectedAmendmentsVisible = rejectedAmendments.filter(idObj =>
      nonTerminatedAmendments.find(
        it => LocAmendUtils.getLinearId(it) === idObj.id
      )
    );
    const discardedAmendmentsVisible = discardedAmendments.filter(idObj =>
      nonTerminatedAmendments.find(
        it => LocAmendUtils.getLinearId(it) === idObj.id
      )
    );
    const activeAmendmentsVisible = activeAmendments.filter(idObj =>
      nonTerminatedAmendments.find(
        it => LocAmendUtils.getLinearId(it) === idObj.id
      )
    );
    const issuedOffContourAmendmentsVisible = issuedOffContourAmendments.filter(
      idObj =>
        nonTerminatedAmendments.find(
          it => LocAmendUtils.getLinearId(it) === idObj.id
        )
    );

    let completedStatus;
    if (isCancelled) {
      completedStatus = DC_AMENDMENT_ACCEPTANCE.CANCELLED;
    } else if (acceptedAmendmentsVisible.length > 0) {
      completedStatus = DC_AMENDMENT_ACCEPTANCE.ACCEPTED;
    } else if (issuedOffContourAmendmentsVisible.length > 0) {
      completedStatus = DC_AMENDMENT_ACCEPTANCE.ISSUED_OFF_CONTOUR;
    } else if (rejectedAmendmentsVisible.length > 0) {
      completedStatus = DC_AMENDMENT_ACCEPTANCE.REJECTED;
    } else if (terminatedAmendments.length > 0) {
      completedStatus = DC_AMENDMENT_ACCEPTANCE.TERMINATED;
    }

    let statusForMultipleRecords = DC_AMENDMENT_ACCEPTANCE.ACTIVE;
    if (isCancelled) {
      statusForMultipleRecords = DC_AMENDMENT_ACCEPTANCE.CANCELLED;
    } else if (activeAmendmentsVisible.length > 0) {
      statusForMultipleRecords = DC_AMENDMENT_ACCEPTANCE.ACTIVE;
    } else if (acceptedAmendmentsVisible.length > 0) {
      statusForMultipleRecords = DC_AMENDMENT_ACCEPTANCE.ACCEPTED;
    } else if (issuedOffContourAmendmentsVisible?.length > 0) {
      statusForMultipleRecords = DC_AMENDMENT_ACCEPTANCE.ISSUED_OFF_CONTOUR;
    } else if (rejectedAmendmentsVisible.length > 0) {
      statusForMultipleRecords = DC_AMENDMENT_ACCEPTANCE.REJECTED;
    } else if (discardedAmendmentsVisible.length > 0) {
      statusForMultipleRecords = DC_AMENDMENT_ACCEPTANCE.DISCARDED;
    } else if (terminatedAmendments.length > 0) {
      statusForMultipleRecords = DC_AMENDMENT_ACCEPTANCE.TERMINATED;
    }

    return {
      firstActableLocAmend: locAmend,
      locAmendStatus: {
        ...statusProps,
        hasFreshDraft: nonTerminatedAmendments.some(
          it => it.drafts && !it._data
        ),
        numberOfRecords: locAmendList.length,
        statusCount: countStatus(locAmendList),
        completedStatus,
        statusForMultipleRecords
      }
    };
  }
  return {};
};
