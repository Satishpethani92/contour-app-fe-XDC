import { last } from 'lodash';
import { nameParser } from 'Pipes';
import React, { useEffect } from 'react';
import { getAsyncWorkflowStateFromDraft } from 'src/appv2/utils/api/asyncWorkflow';
import {
  presentationStateIdentityOfIntendedRecipient,
  presentationStateLastChangedParty,
  presentationStateStatus
} from 'src/appv2/utils/api/presentationState';
import { presentationStateNextReturnToIdentity } from 'src/appv2/utils/api/presentationState';

import AuditLog from '../../../../../components/Common/AuditLog';
import {
  DP_AUDIT_LOG_STATUS,
  DP_DRAFT_FLOW,
  DP_PRESENT_DIRECTION,
  DP_STATUS
} from '../../../../../constant/DP';
import { DRAFT_ACTION } from '../../../../../constant/Draft';
import { USER_ROLE } from '../../../../../../appv2/constant/User';
import { usePromise } from '../../../../../hooks/usePromise';
import i18n from '../../../../../i18n';
import { httpService, userService } from '../../../../../services';
import AuditLogUtils from '../../../../../utils/AuditLogUtils';
import DPUtils from '../../../../../utils/DPUtils';
import DraftUtils from '../../../../../../appv2/utils/DraftUtils';

const DPAuditLog = ({ dpLinearId }) => {
  const [{ isLoading, data: { historyList } = {} }, run] = usePromise();

  useEffect(() => {
    run(fetchDPAuditLog(dpLinearId));
  }, [dpLinearId]);

  return (
    <AuditLog
      historyList={historyList}
      statusHeader={'common.label.dpStatus'}
      isLoading={isLoading}
    />
  );
};

const fetchDPAuditLog = dpLinearId => async () => {
  const dpHistory = await httpService.getDPHistoryByLinearId(dpLinearId);

  const fullAmendmentHistoryFullState = dpHistory
    .map(massageDPDraft)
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
      .map(mapDPHistoryToHistoryEntry)
      .reverse()
  };
};

const massageDPDraft = andOrDraft => {
  if (andOrDraft.drafts) {
    const { args, draftFlow } =
      DraftUtils.getDraftObjFromAndOrDraft(andOrDraft);
    if (draftFlow) {
      const params = {};
      switch (draftFlow) {
        case DP_DRAFT_FLOW.BENEFICIARY_SUBMIT:
        case DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT:
          params.presentToParty = nameParser.beautify(args.presentTo);
          if (args.presentThrough) {
            params.through = i18n.t(
              'features.DP.components.Overview.components.DPAuditLog.actionLog.label.through',
              {
                presentThroughParty: nameParser.beautify(args.presentThrough)
              }
            );
          }
          break;
        case DP_DRAFT_FLOW.BANK_FORWARD:
          params.party = nameParser.beautify(args.presentTo);
          break;
        case DP_DRAFT_FLOW.BANK_RETURN:
          params.party = nameParser.beautify(
            presentationStateNextReturnToIdentity(andOrDraft)
          );
          break;
      }
      andOrDraft.drafts[0].action.flow = {
        name: draftFlow,
        params
      };
    }
    return andOrDraft;
  } else {
    return andOrDraft;
  }
};

const mapDPHistoryToHistoryEntry = (it, i, ar) => {
  const latestDraftHistory = last(it?.draftHistoryList);
  const isPendingAsyncWorkflow = latestDraftHistory
    ? getAsyncWorkflowStateFromDraft(latestDraftHistory).pending
    : false;

  const party =
    latestDraftHistory?.action?.lastChangedByName ??
    presentationStateLastChangedParty(it.dataHistory) ??
    userService.getIdentity();

  return {
    isPendingAsyncWorkflow,
    party,
    date: it.dataHistory?._data?.facts?.lastChangedTime,
    status: statusToI18nKeyMap[getStatus(it.dataHistory)],
    actionLog: addI18nKeyToActionLog(
      getActionLog(it.dataHistory, ar[i - 1]?.dataHistory)
    ),
    draftHistoryList: AuditLogUtils.buildDraftHistoryList(it.draftHistoryList)
      .map(addI18nKeyToDraftHistory)
      .reverse()
  };
};

const getStatus = dp => {
  if (!dp) {
    return null;
  }

  const lastChangedRole = DPUtils.getLastChangedRole(dp);

  switch (dp._data?.status) {
    case DP_STATUS.BENEFICIARY_TO_RESUBMIT:
      // bank initiated
      return DP_AUDIT_LOG_STATUS.BANK_REVIEW;
    case DP_STATUS.CANCELLED:
      return DP_AUDIT_LOG_STATUS.CANCELLED;
    case DP_STATUS.ISSUING_BANK_ACCEPTED:
    case DP_STATUS.ISSUING_BANK_SET_DUEDATE:
    case DP_STATUS.ISSUING_BANK_RELEASED:
      if (dp._data?.applicantWaivedDiscrepancies) {
        return DP_AUDIT_LOG_STATUS.WAIVER_ACCEPTED;
      } else {
        return DP_AUDIT_LOG_STATUS.ACCEPTED;
      }
    case DP_STATUS.BANK_TO_REVIEW:
      if (lastChangedRole === USER_ROLE.beneficiary) {
        return DP_AUDIT_LOG_STATUS.SUBMITTED;
      } else {
        return DP_AUDIT_LOG_STATUS.BANK_REVIEW;
      }
    case DP_STATUS.APPLICANT_TO_REVIEW_DISCREPANCIES:
      return DP_AUDIT_LOG_STATUS.DISCREPANT;
    case DP_STATUS.APPLICANT_WAIVED_DISCREPANCIES:
      return DP_AUDIT_LOG_STATUS.WAIVER_PROVIDED;
    case DP_STATUS.APPLICANT_REJECTED_DISCREPANCIES:
      return DP_AUDIT_LOG_STATUS.DISCREPANCIES_REJECTED;
    case DP_STATUS.ISSUING_BANK_CLOSE:
      return DP_AUDIT_LOG_STATUS.CLOSED;
  }
};

const getActionLog = (currentDP, previousDP) => {
  if (!currentDP) {
    return null;
  }

  const currentStatus = presentationStateStatus(currentDP);
  const lastChangedRole = DPUtils.getLastChangedRole(currentDP);
  let name;
  const params = {};

  if (currentStatus === DP_STATUS.BANK_TO_REVIEW) {
    if (lastChangedRole === USER_ROLE.beneficiary) {
      name = DP_STATUS.BENEFICIARY_PRESENT;
      params.presentToParty = nameParser.beautify(
        presentationStateIdentityOfIntendedRecipient(currentDP)
      );

      const presentThroughParty = DPUtils.getIdentityByUserRole(
        currentDP,
        USER_ROLE.presentingBank
      );
      if (presentThroughParty) {
        params.through = i18n.t(
          'features.DP.components.Overview.components.DPAuditLog.actionLog.label.through',
          {
            presentThroughParty: nameParser.beautify(presentThroughParty)
          }
        );
      }
    } else {
      const presentationDirection = DPUtils.getPresentDirectionFromHistory(
        currentDP,
        previousDP
      );
      if (presentationDirection === DP_PRESENT_DIRECTION.FORWARD) {
        name = DP_STATUS.BANK_FORWARDED;
      } else if (presentationDirection === DP_PRESENT_DIRECTION.RETURN) {
        name = DP_STATUS.BANK_RETURNED;
      }

      params.party = nameParser.beautify(currentDP?._data?.currentHolder);
    }
  } else if (currentStatus === DP_STATUS.BENEFICIARY_TO_RESUBMIT) {
    name = DP_STATUS.BENEFICIARY_TO_RESUBMIT;
    params.party = nameParser.beautify(
      DPUtils.getIdentityByUserRole(currentDP, USER_ROLE.beneficiary)
    );
  } else if (
    currentStatus === DP_STATUS.ISSUING_BANK_ACCEPTED &&
    currentDP._data?.applicantWaivedDiscrepancies
  ) {
    name = DP_STATUS.WAIVER_ACCEPTED;
  } else {
    name = currentStatus;
  }

  return {
    name,
    params
  };
};

const addI18nKeyToDraftHistory = draftHistory => {
  if (
    draftHistory &&
    typeof draftHistory.actionLog === 'object' &&
    draftHistory.actionLog.name
  ) {
    draftHistory.actionLog.name =
      draftActionLogToI18nKeyMap[draftHistory.actionLog.name];
  } else {
    draftHistory.actionLog = draftActionLogToI18nKeyMap[draftHistory.actionLog];
  }
  return draftHistory;
};

const addI18nKeyToActionLog = actionLog => {
  if (actionLog && typeof actionLog === 'object' && actionLog.name) {
    actionLog.name = actionLogToI18nKeyMap[actionLog.name];
  } else {
    actionLog = actionLogToI18nKeyMap[actionLog];
  }
  return actionLog;
};

const statusToI18nKeyMap = {
  [DP_AUDIT_LOG_STATUS.SUBMITTED]:
    'features.DP.components.Overview.components.DPAuditLog.status.label.submitted',
  [DP_AUDIT_LOG_STATUS.BANK_REVIEW]:
    'features.DP.components.Overview.components.DPAuditLog.status.label.bankReview',
  [DP_AUDIT_LOG_STATUS.ACCEPTED]:
    'features.DP.components.Overview.components.DPAuditLog.status.label.accepted',
  [DP_AUDIT_LOG_STATUS.CANCELLED]:
    'features.DP.components.Overview.components.DPAuditLog.status.label.cancelled',

  // deprecated in 5.0.0
  [DP_AUDIT_LOG_STATUS.DISCREPANT]:
    'features.DP.components.Overview.components.DPAuditLog.status.label.discrepant',
  [DP_AUDIT_LOG_STATUS.WAIVER_PROVIDED]:
    'features.DP.components.Overview.components.DPAuditLog.status.label.waiverProvided',
  [DP_AUDIT_LOG_STATUS.WAIVER_ACCEPTED]:
    'features.DP.components.Overview.components.DPAuditLog.status.label.waiverAccepted',
  [DP_AUDIT_LOG_STATUS.DISCREPANCIES_REJECTED]:
    'features.DP.components.Overview.components.DPAuditLog.status.label.discrepanciesRejected',
  [DP_AUDIT_LOG_STATUS.CLOSED]:
    'features.DP.components.Overview.components.DPAuditLog.status.label.closed'
};

const actionLogToI18nKeyMap = {
  [DP_STATUS.BENEFICIARY_PRESENT]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.presentedTo',
  [DP_STATUS.BENEFICIARY_TO_RESUBMIT]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.returnedTo',
  [DP_STATUS.BANK_FORWARDED]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.forwardedTo',
  [DP_STATUS.BANK_RETURNED]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.returnedTo',
  [DP_STATUS.ISSUING_BANK_ACCEPTED]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.accepted',
  [DP_STATUS.ISSUING_BANK_SET_DUEDATE]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.paymentDueDateSet',
  [DP_STATUS.ISSUING_BANK_RELEASED]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.documentsReleased',
  [DP_STATUS.CANCELLED]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.cancelled',

  // deprecated in 5.0.0
  [DP_STATUS.APPLICANT_TO_REVIEW_DISCREPANCIES]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.notifiedDiscrepancies',
  [DP_STATUS.APPLICANT_WAIVED_DISCREPANCIES]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.providedWaiverForDiscrepancies',
  [DP_STATUS.APPLICANT_REJECTED_DISCREPANCIES]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.rejectedDiscrepancies',
  [DP_STATUS.WAIVER_ACCEPTED]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.waiverAccepted',
  [DP_STATUS.ISSUING_BANK_CLOSE]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.closed'
};

const draftActionLogToI18nKeyMap = {
  [DRAFT_ACTION.VERIFY]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.verified',
  [DRAFT_ACTION.APPROVE]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.approved',
  [DRAFT_ACTION.REJECT]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.rejected',
  [DRAFT_ACTION.DELETE]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.deleted',

  [DP_DRAFT_FLOW.BENEFICIARY_SUBMIT]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.presentedTo',
  [DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.presentedTo',
  [DP_DRAFT_FLOW.BANK_FORWARD]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.forwardedTo',
  [DP_DRAFT_FLOW.BANK_RETURN]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.returnedTo',
  [DP_DRAFT_FLOW.ISSUING_BANK_ACCEPT_PRESENTATION]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.accepted',
  [DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.paymentDueDateSet',
  [DP_DRAFT_FLOW.ISSUING_BANK_RELEASE_DOCUMENTS]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.documentsReleased',
  [DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.paymentDueDateSetAndDocumentsReleased',

  // deprecated in 5.0.0
  [DP_DRAFT_FLOW.ISSUING_BANK_NOTIFY_DISCREPANCIES]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.notifiedDiscrepancies',
  [DP_DRAFT_FLOW.APPLICANT_WAIVE_DISCREPANCIES]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.providedWaiverForDiscrepancies',
  [DP_DRAFT_FLOW.APPLICANT_REJECT_DISCREPANCIES]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.rejectedDiscrepancies',
  [DP_DRAFT_FLOW.ISSUING_BANK_ACCEPT_WAIVER]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.waiverAccepted',
  [DP_DRAFT_FLOW.ISSUING_BANK_CLOSE]:
    'features.DP.components.Overview.components.DPAuditLog.actionLog.label.closed'
};

export default DPAuditLog;
