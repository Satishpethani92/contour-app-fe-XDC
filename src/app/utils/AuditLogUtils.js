import { last } from 'lodash';

import { DRAFT_ACTION, DRAFT_CONSUME_TYPE } from '../constant/Draft';

import { getLastScopedIdFromValidatedBy } from 'src/appv2/utils/api/utils';

const foldAndOrDraftHistoryIntoHistoryList = (
  historyListState,
  andOrDraftHistory
) => {
  const { pendingRecord } = historyListState;
  const recordToBeWritten = pendingRecord ?? {
    dataHistory: null,
    draftHistoryList: []
  };

  if (andOrDraftHistory.drafts) {
    recordToBeWritten.draftHistoryList.push(andOrDraftHistory.drafts[0]);
    if (!pendingRecord) {
      historyListState.pendingRecord = recordToBeWritten;
    }
  } else {
    recordToBeWritten.dataHistory = { _data: andOrDraftHistory._data };
    historyListState.list.push(recordToBeWritten);
    historyListState.pendingRecord = null;
  }

  return historyListState;
};

const buildDraftHistoryList = draftHistoryList =>
  draftHistoryList
    .map(buildDraftSubHistoryList)
    .reduce(foldDraftSubHistoryList, []);

/**
 * private functions below
 */

const buildDraftSubHistoryList = draft => {
  const lastScopedId = getLastScopedIdFromValidatedBy(
    draft.action?.validatedBy
  );
  const list = [];

  switch (draft.consumeType) {
    case DRAFT_CONSUME_TYPE.REPLACE:
    case DRAFT_CONSUME_TYPE.REJECT:
      list.push({
        scopedId: lastScopedId,
        date: draft.recordedAt,
        actionLog: getDraftActionMadeByScopedId(
          draft.action?.validatedBy,
          draft.action?.flow,
          lastScopedId
        ),
        comments: draft.action?.draftComments
      });
      if (draft.consumed) {
        list.push({
          scopedId: draft.consumedBy,
          date: draft.consumed,
          actionLog:
            draft.consumeType === DRAFT_CONSUME_TYPE.REJECT
              ? DRAFT_ACTION.REJECT
              : draft.consumeType,
          comments: draft.action?.draftComments
        });
      }
      return list;
    case DRAFT_CONSUME_TYPE.EXECUTE:
      return [
        {
          scopedId: lastScopedId,
          date:
            draft.action.lastChangedTime || draft.recordedAt || draft.consumed,
          actionLog: getDraftActionMadeByScopedId(
            draft.action?.validatedBy,
            draft.action?.flow,
            lastScopedId
          ),
          comments: draft.action?.draftComments
        }
      ];
    case DRAFT_CONSUME_TYPE.DELETE:
      return [
        {
          scopedId: lastScopedId,
          date: draft.consumed,
          actionLog: getDraftActionMadeByScopedId(
            draft.action?.validatedBy,
            draft.action?.flow,
            lastScopedId
          ),
          comments: draft.action?.draftComments
        },
        {
          scopedId: draft.consumedBy,
          date: draft.consumed,
          actionLog: DRAFT_ACTION.DELETE,
          comments: [...(draft.action?.draftComments ?? []), null]
        }
      ];
    default:
      return [
        {
          scopedId: lastScopedId,
          date: draft.consumed ?? draft.recordedAt,
          actionLog: getDraftActionMadeByScopedId(
            draft.action?.validatedBy,
            draft.action?.flow,
            lastScopedId
          ),
          comments: draft.action?.draftComments
        }
      ];
  }
};

const getDraftActionMadeByScopedId = (validatedBy, flow, scopedId) => {
  const { maker, checker, approvers } = validatedBy;
  if (scopedId === maker) {
    return flow;
  }
  if (approvers.includes(scopedId)) {
    return DRAFT_ACTION.APPROVE;
  }
  if (scopedId === checker) {
    return DRAFT_ACTION.VERIFY;
  }
};

const foldDraftSubHistoryList = (draftHistoryList, subHistoryList) => {
  const lastHistory = last(draftHistoryList);
  const [firstSubHistory, secondSubHistory] = subHistoryList;

  if (
    lastHistory?.scopedId &&
    firstSubHistory?.scopedId &&
    lastHistory?.scopedId === firstSubHistory?.scopedId &&
    lastHistory?.actionLog !== DRAFT_CONSUME_TYPE.DELETE
  ) {
    return draftHistoryList.slice(0, -1).concat(subHistoryList);
  } else if (!firstSubHistory?.scopedId && firstSubHistory?.comments) {
    draftHistoryList[draftHistoryList.length - 1].comments =
      firstSubHistory?.comments;
    return secondSubHistory
      ? draftHistoryList.concat([secondSubHistory])
      : draftHistoryList;
  } else {
    return draftHistoryList.concat(subHistoryList);
  }
};

const AuditLogUtils = {
  foldAndOrDraftHistoryIntoHistoryList,
  buildDraftHistoryList
};

export default AuditLogUtils;
