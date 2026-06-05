import { last } from 'lodash';
import React from 'react';
import { getAsyncWorkflowStateFromDraft } from 'src/appv2/utils/api/asyncWorkflow';
import { locStateLastChangedParty } from 'src/appv2/utils/api/locState';
import { locAppStateLastChangedIdentity } from 'src/appv2/utils/api/locApplicationState';

import AuditLog from '../../../components/Common/AuditLog';
import {
  DC_APPLICATION_DRAFT_FLOW,
  DC_APPLICATION_DRAFT_FLOW_LIST,
  DC_APPLICATION_AUDIT_LOG_STATUS,
  DC_ISSUANCE_RESPONSE
} from '../../../../appv2/constant/DCApplication';
import { DRAFT_ACTION } from '../../../constant/Draft';
import { USER_ROLE } from '../../../../appv2/constant/User';
import { usePromise } from '../../../hooks/usePromise';
import { httpService, userService } from '../../../services/index';
import AuditLogUtils from '../../../utils/AuditLogUtils';
import LcStatusUtils from '../../../../appv2/utils/LcStatusUtils';
import { locAppDraftFlow } from 'src/appv2/utils/api/locApplicationState';
import LcPropsUtils from 'src/appv2/utils/LcPropsUtils';

const DCApplicationAuditLog = ({ appLinearId, locLinearIdList }) => {
  const [{ isLoading, data: { historyList } = {} }] = usePromise(
    fetchApplicationAuditLog(appLinearId, locLinearIdList)
  );

  return (
    <AuditLog
      historyList={historyList}
      statusHeader={'common.label.dcStatus'}
      isLoading={isLoading}
    />
  );
};

const fetchApplicationAuditLog = (appLinearId, locLinearIdList) => async () => {
  let locHistory;

  const appHistory = await httpService.getLocAppAndOrDraftHistory(appLinearId);

  try {
    if (Array.isArray(locLinearIdList) && locLinearIdList.length > 0) {
      locHistory = (
        await Promise.all(
          locLinearIdList.map(locLinearId =>
            httpService.getLocAndOrDraftHistoryByLocLinearId(locLinearId)
          )
        )
      ).reduce((acc, cur) => acc.concat(cur), []);
    } else {
      const loc = await httpService.getLcByAppLinearId(appLinearId);
      locHistory = await httpService.getLocAndOrDraftHistoryByLocLinearId(
        loc._data?.linearId.id
      );
    }
  } catch (e) {
    locHistory = [];
  }

  const lastLocHistory = last(locHistory);
  const isLocCancelled = lastLocHistory?._data?.status === 'CANCELLED';
  const lastLocAppHistory = last(appHistory);

  const fullLocHistoryFullState = locHistory
    .filter(isLocHistory)
    .reduce(AuditLogUtils.foldAndOrDraftHistoryIntoHistoryList, {
      list: [],
      pendingRecord: null
    });
  const timestampToLocHistoryMap = new Map(
    fullLocHistoryFullState.list.map(it => [
      it.dataHistory?._data?.facts?.lastChangedTime,
      it
    ])
  );

  const fullApplicationHistoryState = appHistory
    .concat(
      isLocCancelled
        ? [
            createFakeCancelledApplicationHistory(
              lastLocHistory,
              lastLocAppHistory
            )
          ]
        : []
    )
    .map(massageDCApplicationDraft)
    .filter(
      locApp =>
        isApplicationHistory(locApp) ||
        timestampToLocHistoryMap.get(locApp?._data?.facts?.lastChangedTime)
    )
    .reduce(AuditLogUtils.foldAndOrDraftHistoryIntoHistoryList, {
      list: [],
      pendingRecord: null
    });

  return {
    historyList: fullApplicationHistoryState.list
      .concat(
        fullApplicationHistoryState.pendingRecord
          ? [fullApplicationHistoryState.pendingRecord]
          : []
      )
      .concat(
        fullLocHistoryFullState.pendingRecord
          ? [fullLocHistoryFullState.pendingRecord]
          : []
      )
      .map((it, index, arr) => ({
        currentHistory: it,
        previousHistory: index > 0 ? arr[index - 1] : null
      }))
      .map(mapApplicationHistoryToHistoryEntry(timestampToLocHistoryMap))
      .filter(
        it =>
          !!it.actionLog ||
          (it.draftHistoryList.length > 0 &&
            !!it.draftHistoryList[it.draftHistoryList.length - 1].actionLog) // last draft history is what maker initially did, don't include unknown action
      )
      .reverse()
  };
};

const createFakeCancelledApplicationHistory = (loc, locApp) => {
  return {
    _data: {
      lcResponse: {
        ...locApp?._data?.lcResponse,
        cancelled: true
      },
      props: loc?._data?.props,
      facts: loc?._data?.facts
    }
  };
};

const massageDCApplicationDraft = andOrDraft => {
  if (andOrDraft.drafts) {
    const draftFlow = locAppDraftFlow(andOrDraft);
    if (draftFlow) {
      andOrDraft.drafts[0].action.flow = draftFlow;
    }
    return andOrDraft;
  } else {
    return andOrDraft;
  }
};

const mapApplicationHistoryToHistoryEntry =
  timestampToLocHistoryMap =>
  ({ currentHistory, previousHistory }) => {
    const locHistoryState = timestampToLocHistoryMap.get(
      currentHistory.dataHistory?._data?.facts?.lastChangedTime
    );

    const latestDraftHistory = last(currentHistory?.draftHistoryList);
    const isPendingAsyncWorkflow = latestDraftHistory
      ? getAsyncWorkflowStateFromDraft(latestDraftHistory).pending
      : false;

    const party =
      latestDraftHistory?.action?.lastChangedByName ??
      locStateLastChangedParty(currentHistory.dataHistory) ??
      userService.getIdentity();

    return {
      isPendingAsyncWorkflow,
      party,
      date: currentHistory.dataHistory?._data?.facts?.lastChangedTime,
      status: statusToI18nKeyMap[getStatus(currentHistory.dataHistory)],
      actionLog:
        actionLogToI18nKeyMap[
          getActionLog(
            currentHistory.dataHistory,
            locHistoryState?.dataHistory,
            previousHistory?.dataHistory
          )
        ],
      draftHistoryList: AuditLogUtils.buildDraftHistoryList(
        currentHistory.draftHistoryList.concat(
          locHistoryState?.draftHistoryList ?? []
        )
      )
        .map(addI18nKeyToDraftHistory)
        .reverse()
    };
  };

const getStatus = locApp => {
  if (!locApp) {
    return null;
  }

  const lcResponse = locApp._data?.lcResponse;
  const { isIssued, isCompleted, roles } =
    LcStatusUtils.getNextResponse(locApp);
  const fromRoles = LcPropsUtils.getRolesByPartyFromLcParties(
    locAppStateLastChangedIdentity(locApp),
    locApp._data?.props?.parties
  );

  if (lcResponse?.cancelled) {
    if (
      [USER_ROLE.applicant, USER_ROLE.beneficiary].some(role =>
        fromRoles.includes(role)
      )
    ) {
      return DC_APPLICATION_AUDIT_LOG_STATUS.DISCARDED;
    } else {
      return DC_APPLICATION_AUDIT_LOG_STATUS.CANCELLED;
    }
  }

  if (!isIssued) {
    if (roles.includes(USER_ROLE.issuingBank)) {
      return DC_APPLICATION_AUDIT_LOG_STATUS.APPLICATION;
    } else if (roles.includes(USER_ROLE.beneficiary)) {
      return DC_APPLICATION_AUDIT_LOG_STATUS.DRAFT_TEXT;
    } else if (roles.includes(USER_ROLE.applicant)) {
      if (fromRoles.includes(USER_ROLE.beneficiary)) {
        return DC_APPLICATION_AUDIT_LOG_STATUS.DRAFT_TEXT;
      } else if (fromRoles.includes(USER_ROLE.issuingBank)) {
        return DC_APPLICATION_AUDIT_LOG_STATUS.APPLICATION;
      }
    }
  }

  if (
    lcResponse?.confirmingParty ||
    lcResponse?.availableWithBank ||
    lcResponse?.advisingBank
  ) {
    return DC_APPLICATION_AUDIT_LOG_STATUS.ISSUED_AND_ADVISED;
  } else {
    if (isCompleted) {
      return DC_APPLICATION_AUDIT_LOG_STATUS.ISSUED_AND_REJECTED;
    } else {
      return DC_APPLICATION_AUDIT_LOG_STATUS.ISSUED;
    }
  }
};

const getActionLog = (locApp, loc, previousLocApp) => {
  const response = LcStatusUtils.getResponseByIdentity(
    locApp,
    loc?._data,
    locAppStateLastChangedIdentity(locApp)
  );
  const previousLastChangedByRoles = LcPropsUtils.getRolesByPartyFromLcParties(
    locAppStateLastChangedIdentity(previousLocApp),
    previousLocApp?._data?.props?.parties
  );

  if (previousLastChangedByRoles.includes(USER_ROLE.beneficiary)) {
    switch (response) {
      case DC_ISSUANCE_RESPONSE.CONFIRM_ACCEPTED:
        return DC_ISSUANCE_RESPONSE.CONFIRMATION_REQUEST_ACCEPTED;
      case DC_ISSUANCE_RESPONSE.CONFIRM_REJECTED:
        return DC_ISSUANCE_RESPONSE.CONFIRMATION_REQUEST_REJECTED;
      default:
        return response;
    }
  } else {
    if (
      Array.isArray(locApp?._data?.amendments?.amendmentList) &&
      locApp._data.amendments.amendmentList.length > 0
    ) {
      if (
        response === DC_ISSUANCE_RESPONSE.CONFIRMATION_REQUESTED ||
        response === DC_ISSUANCE_RESPONSE.CONFIRM_ACCEPTED ||
        response === DC_ISSUANCE_RESPONSE.CONFIRMATION_REQUEST_REJECTED
      ) {
        return response;
      } else {
        return null;
      }
    } else {
      return response;
    }
  }
};

const isApplicationHistory = locApp => {
  if (locApp?.drafts?.[0]?.action?.flow) {
    return DC_APPLICATION_DRAFT_FLOW_LIST.includes(
      locApp?.drafts?.[0]?.action?.flow
    );
  } else {
    return !(
      Array.isArray(locApp?._data?.amendments?.amendmentList) &&
      locApp._data.amendments.amendmentList.length > 0
    );
  }
};

const isLocHistory = loc => {
  if (loc?.drafts?.[0]?.action?.flow) {
    return DC_APPLICATION_DRAFT_FLOW_LIST.includes(
      loc?.drafts?.[0]?.action?.flow
    );
  } else {
    return true;
  }
};

const addI18nKeyToDraftHistory = draftHistory => {
  draftHistory.actionLog = draftActionLogToI18nKeyMap[draftHistory.actionLog];
  return draftHistory;
};

const statusToI18nKeyMap = {
  [DC_APPLICATION_AUDIT_LOG_STATUS.DRAFT_TEXT]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.status.label.draftText',
  [DC_APPLICATION_AUDIT_LOG_STATUS.APPLICATION]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.status.label.application',
  [DC_APPLICATION_AUDIT_LOG_STATUS.ISSUED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.status.label.issued',
  [DC_APPLICATION_AUDIT_LOG_STATUS.ISSUED_AND_ADVISED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.status.label.issuedAndAdvised',
  [DC_APPLICATION_AUDIT_LOG_STATUS.ISSUED_AND_REJECTED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.status.label.issuedAndRejected',
  [DC_APPLICATION_AUDIT_LOG_STATUS.CANCELLED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.status.label.cancelled',
  [DC_APPLICATION_AUDIT_LOG_STATUS.DISCARDED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.status.label.discarded'
};

const actionLogToI18nKeyMap = {
  [DC_ISSUANCE_RESPONSE.ENDORSE]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.endorsed',
  [DC_ISSUANCE_RESPONSE.EDIT]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.editedAndReturned',
  [DC_ISSUANCE_RESPONSE.REJECT]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.returned',
  [DC_ISSUANCE_RESPONSE.APPLIED_TO_BENEFICIARY]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.sentToBeneficiary',
  [DC_ISSUANCE_RESPONSE.APPLIED_TO_ISSUING_BANK]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.submittedToIssuingBank',
  [DC_ISSUANCE_RESPONSE.SUBMITTED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.submitted',
  [DC_ISSUANCE_RESPONSE.ISSUE_ACCEPTED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.issued',
  [DC_ISSUANCE_RESPONSE.ISSUE_REJECTED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.returned',
  [DC_ISSUANCE_RESPONSE.ADVISE_ACCEPTED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.advised',
  [DC_ISSUANCE_RESPONSE.ADVISE_REJECTED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.rejected',
  [DC_ISSUANCE_RESPONSE.CONFIRM_ACCEPTED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.advisedWithConfirmation',
  [DC_ISSUANCE_RESPONSE.CONFIRM_REJECTED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.advisedWithoutConfirmation',
  [DC_ISSUANCE_RESPONSE.CANCELLED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.cancelled',
  [DC_ISSUANCE_RESPONSE.DISCARDED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.discarded',
  [DC_ISSUANCE_RESPONSE.CONFIRMATION_REQUESTED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.confirmationRequested',
  [DC_ISSUANCE_RESPONSE.CONFIRMATION_REQUEST_ACCEPTED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.confirmationAdded',
  [DC_ISSUANCE_RESPONSE.CONFIRMATION_REQUEST_REJECTED]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.confirmationRejected'
};

const draftActionLogToI18nKeyMap = {
  [DRAFT_ACTION.VERIFY]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.verified',
  [DRAFT_ACTION.APPROVE]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.approved',
  [DRAFT_ACTION.REJECT]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.rejected',
  [DRAFT_ACTION.DELETE]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.deleted',

  [DC_APPLICATION_DRAFT_FLOW.SEND_APPLICATION_TO_BENEFICIARY]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.sentToBeneficiary',
  [DC_APPLICATION_DRAFT_FLOW.SUBMIT_APPLICATION_TO_ISSUING_BANK]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.submittedToIssuingBank',
  [DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION_EDIT_BY_APPLICANT]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.editedAndSentToBeneficiary',
  [DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION_ENDORSE_BY_BENEFICIARY]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.endorsed',
  [DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION_EDIT_BY_BENEFICIARY]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.editedAndReturned',
  [DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION_REJECT_BY_BENEFICIARY]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.returned',
  [DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION_TO_ISSUING_BANK]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.editedAndSubmittedToIssuingBank',
  [DC_APPLICATION_DRAFT_FLOW.DISCARD_APPLICATION]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.discarded',
  [DC_APPLICATION_DRAFT_FLOW.ISSUING_BANK_ISSUE]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.issued',
  [DC_APPLICATION_DRAFT_FLOW.CONFIRMING_BANK_ADVISE_WITH_CONFIRMATION]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.advisedWithConfirmation',
  [DC_APPLICATION_DRAFT_FLOW.CONFIRMING_BANK_ADVISE_WITHOUT_CONFIRMATION]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.advisedWithoutConfirmation',
  [DC_APPLICATION_DRAFT_FLOW.AVAILABLE_WITH_BANK_ADVISE]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.advised',
  [DC_APPLICATION_DRAFT_FLOW.ADVISING_BANK_ADVISE]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.advised',
  [DC_APPLICATION_DRAFT_FLOW.BANK_REJECT_ISSUING_BANK]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.returned',
  [DC_APPLICATION_DRAFT_FLOW.BANK_REJECT_CONFIRMING_BANK]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.rejected',
  [DC_APPLICATION_DRAFT_FLOW.BANK_REJECT_AVAILABLE_WITH_BANK]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.rejected',
  [DC_APPLICATION_DRAFT_FLOW.BANK_REJECT_ADVISING_BANK]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.rejected',
  [DC_APPLICATION_DRAFT_FLOW.LOC_REQUEST_CONFIRMATION]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.confirmationRequested',
  [DC_APPLICATION_DRAFT_FLOW.LOC_APPROVE_CONFIRMATION]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.confirmationAdded',
  [DC_APPLICATION_DRAFT_FLOW.LOC_REJECT_CONFIRMATION]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.confirmationRejected',
  [DC_APPLICATION_DRAFT_FLOW.LOC_CANCEL]:
    'features.DCApplication.DCOverview.DCApplicationAuditLog.actionLog.label.cancelled'
};

export default DCApplicationAuditLog;
