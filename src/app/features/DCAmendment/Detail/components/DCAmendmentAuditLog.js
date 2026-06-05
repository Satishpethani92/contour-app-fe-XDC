import { last } from 'lodash';
import React from 'react';
import { useSelector } from 'react-redux';
import { getAsyncWorkflowStateFromDraft } from 'src/appv2/utils/api/asyncWorkflow';

import AuditLog from '../../../../components/Common/AuditLog';
import {
  DC_AMENDMENT_AUDIT_LOG_STATUS,
  DC_AMENDMENT_DRAFT_FLOW,
  DC_AMENDMENT_RESPONSE
} from '../../../../constant/DCAmendment';
import { DRAFT_ACTION } from '../../../../constant/Draft';
import { USER_ROLE } from '../../../../../appv2/constant/User';
import { usePromise } from '../../../../hooks/usePromise';
import { httpService, userService } from '../../../../services';
import AuditLogUtils from '../../../../utils/AuditLogUtils';
import LocAmendUtils from '../../../../utils/dcAmendment/LocAmendUtils';
import { dcAmendmentAndOrDraftSelector } from '../redux/selector';

const DCAmendmentAuditLog = () => {
  const dcAmendment = useSelector(dcAmendmentAndOrDraftSelector);
  const [{ isLoading, data: { historyList } = {} }] = usePromise(
    fetchAmendmentAuditLog(dcAmendment)
  );

  return (
    <AuditLog
      historyList={historyList}
      statusHeader={'common.label.amendmentStatus'}
      isLoading={isLoading}
    />
  );
};

const fetchAmendmentAuditLog = dcAmendment => async () => {
  const amendmentHistory =
    await httpService.getLocAmendmentAndOrDraftHistoryByLinearId(
      LocAmendUtils.getLinearId(dcAmendment)
    );

  const fullAmendmentHistoryFullState = amendmentHistory
    .map(massageLocAmendmentDraft)
    .reduce(AuditLogUtils.foldAndOrDraftHistoryIntoHistoryList, {
      list: [],
      pendingRecord: null
    });

  return {
    historyList: fullAmendmentHistoryFullState.list
      .concat(
        fullAmendmentHistoryFullState.pendingRecord
          ? [fullAmendmentHistoryFullState.pendingRecord]
          : []
      )
      .map(mapAmendmentHistoryToHistoryEntry)
      .filter(
        ({ actionLog, draftHistoryList }) =>
          !!actionLog || draftHistoryList.length > 0
      )
      .reverse()
  };
};

const massageLocAmendmentDraft = andOrDraft => {
  if (andOrDraft.drafts) {
    const { draftFlow } = LocAmendUtils.getDraftObjFromAndOrDraft(andOrDraft);
    if (draftFlow) {
      andOrDraft.drafts[0].action.flow = draftFlow;
    }
    return andOrDraft;
  } else {
    return andOrDraft;
  }
};

const mapAmendmentHistoryToHistoryEntry = it => {
  const { draftHistoryList } = it;
  const latestDraftHistory = last(draftHistoryList);
  const isPendingAsyncWorkflow = latestDraftHistory
    ? getAsyncWorkflowStateFromDraft(latestDraftHistory).pending
    : false;

  const party =
    latestDraftHistory?.action?.lastChangedByName ??
    LocAmendUtils.getLastChangedParty(it.dataHistory) ??
    userService.getIdentity();

  return {
    isPendingAsyncWorkflow,
    party,
    date: it.dataHistory?._data?.facts?.lastChangedTime,
    status: statusToI18nKeyMap[getStatus(it.dataHistory)],
    actionLog: actionLogToI18nKeyMap[getActionLog(it.dataHistory)],
    draftHistoryList: AuditLogUtils.buildDraftHistoryList(draftHistoryList)
      .map(addI18nKeyToDraftHistory)
      .reverse()
  };
};

const getStatus = locAmend => {
  if (!locAmend) {
    return null;
  }

  const nextResponseRole = LocAmendUtils.getNextResponseRole(locAmend);
  const lastChangedRole = LocAmendUtils.getLastChangedRole(locAmend);
  const lastResponse = LocAmendUtils.getResponseByRole(
    locAmend,
    lastChangedRole
  );

  switch (nextResponseRole) {
    case USER_ROLE.issuingBank:
      return DC_AMENDMENT_AUDIT_LOG_STATUS.AMENDMENT_REQUESTED;
    case USER_ROLE.applicant:
      if (lastChangedRole === USER_ROLE.issuingBank) {
        return DC_AMENDMENT_AUDIT_LOG_STATUS.AMENDMENT_RETURNED;
      } else {
        return DC_AMENDMENT_AUDIT_LOG_STATUS.DRAFT_TEXT;
      }
    default:
      if (LocAmendUtils.isIssued(locAmend)) {
        return DC_AMENDMENT_AUDIT_LOG_STATUS.AMENDED;
      } else if (lastResponse === DC_AMENDMENT_RESPONSE.DISCARDED) {
        return DC_AMENDMENT_AUDIT_LOG_STATUS.DISCARDED;
      } else {
        return DC_AMENDMENT_AUDIT_LOG_STATUS.DRAFT_TEXT;
      }
  }
};

const getActionLog = locAmend => {
  return LocAmendUtils.getResponseByIdentity(
    locAmend,
    LocAmendUtils.getLastChangedParty(locAmend)
  );
};

const addI18nKeyToDraftHistory = draftHistory => {
  draftHistory.actionLog = draftActionLogToI18nKeyMap[draftHistory.actionLog];
  return draftHistory;
};

const statusToI18nKeyMap = {
  [DC_AMENDMENT_AUDIT_LOG_STATUS.DRAFT_TEXT]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.status.label.draftText',
  [DC_AMENDMENT_AUDIT_LOG_STATUS.AMENDMENT_REQUESTED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.status.label.amendmentRequested',
  [DC_AMENDMENT_AUDIT_LOG_STATUS.AMENDMENT_RETURNED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.status.label.amendmentReturned',
  [DC_AMENDMENT_AUDIT_LOG_STATUS.AMENDED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.status.label.amended',
  [DC_AMENDMENT_AUDIT_LOG_STATUS.DISCARDED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.status.label.discarded'
};

const actionLogToI18nKeyMap = {
  [DC_AMENDMENT_RESPONSE.APPLIED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.sentToApplicant',
  [DC_AMENDMENT_RESPONSE.ENDORSE]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.endorsed',
  [DC_AMENDMENT_RESPONSE.EDIT]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.editedAndReturned',
  [DC_AMENDMENT_RESPONSE.REJECT]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.returned',
  [DC_AMENDMENT_RESPONSE.APPLIED_TO_BENEFICIARY]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.sentToBeneficiary',
  [DC_AMENDMENT_RESPONSE.APPLIED_TO_ISSUING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.submittedToIssuingBank',
  [DC_AMENDMENT_RESPONSE.EDIT_TO_BENEFICIARY]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.editedAndSentToBeneficiary',
  [DC_AMENDMENT_RESPONSE.EDIT_TO_ISSUING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.editedAndSubmittedToIssuingBank',
  [DC_AMENDMENT_RESPONSE.ISSUE_ACCEPTED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.issued',
  [DC_AMENDMENT_RESPONSE.ISSUE_REJECTED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.returned',
  [DC_AMENDMENT_RESPONSE.ADVISE_ACCEPTED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.advised',
  [DC_AMENDMENT_RESPONSE.ADVISE_REJECTED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.rejected',
  [DC_AMENDMENT_RESPONSE.CONFIRM_ACCEPTED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.advisedWithConfirmation',
  [DC_AMENDMENT_RESPONSE.CONFIRM_REJECTED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.advisedWithoutConfirmation',
  [DC_AMENDMENT_RESPONSE.CONCLUSION_ACCEPTED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.accepted',
  [DC_AMENDMENT_RESPONSE.CONCLUSION_REJECTED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.rejected',
  [DC_AMENDMENT_RESPONSE.DISCARDED]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.discarded'
};

const draftActionLogToI18nKeyMap = {
  [DRAFT_ACTION.VERIFY]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.verified',
  [DRAFT_ACTION.APPROVE]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.approved',
  [DRAFT_ACTION.REJECT]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.rejected',
  [DRAFT_ACTION.DELETE]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.deleted',

  [DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_BENEFICIARY]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.sentToBeneficiary',
  [DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_ISSUING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.submittedToIssuingBank',
  [DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_APPLICANT]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.sentToApplicant',
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.editedAndSentToBeneficiary',
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.editedAndSubmittedToIssuingBank',
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_SUBMIT_AMENDMENT]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.submittedToIssuingBank',
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_REJECT_AMENDMENT_REJECT]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.returned',
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_REJECT_AMENDMENT_DISCARD]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.discarded',
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_ACCEPT]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.endorsed',
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_REJECT]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.returned',
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_DISCARD]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.discarded',
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_EDIT]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.editedAndReturned',
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_ACCEPT_LOC_AMENDMENT]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.accepted',
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_REJECT_LOC_AMENDMENT]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.rejected',
  [DC_AMENDMENT_DRAFT_FLOW.ISSUER_ENDORSEMENT_RETURN]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.returned',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_ISSUING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.issued',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_PREV_CONFIRMING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.advised',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_CONFIRMING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.advisedWithConfirmation',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_CONFIRMING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.advisedWithoutConfirmation',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.advisedWithConfirmation',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.advisedWithoutConfirmation',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_AVAILABLE_WITH_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.advised',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.advised',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_ADVISING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.advised',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_ADVISING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.advised',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_PREV_CONFIRMING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.rejected',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_CONFIRMING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.rejected',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_AVAILABLE_WITH_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.rejected',
  [DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_ADVISING_BANK]:
    'features.DCAmendment.Detail.components.DCAmendmentAuditLog.actionLog.label.rejected'
};

export default DCAmendmentAuditLog;
