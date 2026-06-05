import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  ActivityLogDraftHistoryActionLogUI,
  ActivityLogResponse,
  DataWrapper,
  FEException,
  LOCApplicationState,
  LOCState,
  StateType,
  WorkflowResultPayload
} from 'src/types';
import {
  approveLocConfirmation,
  cancelLoc,
  getLatestDCActivityLog,
  getLocApplicationWithDraftHistory,
  getLocWithDraftHistory,
  handleAsyncWorkflow,
  rejectLocConfirmation,
  requestLocConfirmation
} from 'src/appv2/services';
import { draft, draftIsExecuted } from 'src/appv2/utils/api/draft';
import { locAppStateId } from 'src/appv2/utils/api/locApplicationState';
import {
  cancellableSelector,
  latestLocUISelector,
  LetterOfCreditSliceState,
  locEntityIdSelector,
  stateByLinearIdSelector,
  IDENTIFIER as LocIdentifier
} from 'src/appv2/features/LetterOfCredit/redux';
import {
  currentIdentityAllUsersSelector,
  IdentitySliceState
} from 'src/appv2/modules/identity';
import { getFormActivityLogs } from 'src/appv2/features/LetterOfCredit/api/transform';
import {
  DocumentCreditFlow,
  DocumentCreditFormComment,
  DocumentCreditSliceState,
  IDENTIFIER,
  InitialiseAction,
  FlowdataAction,
  locAppSelector,
  optionsSelector,
  stateUISelector
} from '../../../redux';
import { formToPayload } from '../../../api/transformToPayload';
import {
  locAppToCancelFlowState,
  locAppToCommentsState,
  locStateHistoryToCommentsState,
  locStateToFlowActionState,
  locStateToState
} from '../api/transform';

const getStateObject = (
  state: LetterOfCreditSliceState & DocumentCreditSliceState,
  linearId?: string
) => {
  const stateId = linearId ?? stateUISelector(state)?.id;
  const stateObject = stateByLinearIdSelector(stateId)(state);
  return typeof stateObject === 'undefined'
    ? stateObject
    : (stateObject as DataWrapper<LOCState>);
};

export const loadLatestFormDraftComments = createAsyncThunk<
  DocumentCreditFormComment['draftComments'],
  string,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/loadLatestFormDraftComments`,
  async (linearId, { getState, rejectWithValue }) => {
    const state = getState();
    const stateObject = getStateObject(state, linearId);

    if (stateObject?._type === StateType.LOCState) {
      // @todo restricts on condition to fetch history.
      return getLocWithDraftHistory(linearId).then(({ content }) =>
        locStateHistoryToCommentsState(content)
      );
    }
    return rejectWithValue(FEException.unexpected);
  }
);

export const loadCancelFormDraftComments = createAsyncThunk<
  DocumentCreditFormComment['draftComments'],
  DataWrapper<LOCApplicationState>,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/loadCancelFormDraftComments`,
  async (stateObject, { rejectWithValue }) => {
    const stateId = locAppStateId(stateObject);
    if (stateId) {
      const locApp = !!draft(stateObject)
        ? stateObject
        : // @todo restricts on condition to fetch history.
          await getLocApplicationWithDraftHistory(stateId).then(
            ({ content }) => {
              const secondLastEntry = content.slice(-2)[0];
              return draftIsExecuted(secondLastEntry)
                ? secondLastEntry
                : undefined;
            }
          );
      if (locApp) {
        return locAppToCommentsState(locApp);
      }
    }
    return rejectWithValue(FEException.unexpected);
  }
);

export const loadCancelFlow = createAsyncThunk<
  FlowdataAction['payload'],
  void,
  {
    state: LetterOfCreditSliceState & DocumentCreditSliceState;
  }
>(`${IDENTIFIER}/loadCancelFlow`, (_, { getState, dispatch }) => {
  const state = getState();
  const entity = state[LocIdentifier].entity;
  const cancellable = cancellableSelector(state);
  const locApp = cancellable ? locAppSelector(state) : undefined;
  locApp && dispatch(loadCancelFormDraftComments(locApp));
  return locAppToCancelFlowState(entity, locApp);
});

export const initialiseLatestForm = createAsyncThunk<
  InitialiseAction['payload'],
  string,
  {
    state: LetterOfCreditSliceState & DocumentCreditSliceState;
  }
>(
  `${IDENTIFIER}/initialiseLatestForm`,
  (linearId, { getState, dispatch, rejectWithValue }) => {
    const state = getState();
    const options = optionsSelector(state);
    const stateObject = getStateObject(state, linearId);
    const latestUI = latestLocUISelector(state);
    const entity = getState()[LocIdentifier].entity;

    if (stateObject?._type === StateType.LOCState && latestUI) {
      dispatch(loadLatestFormDraftComments(linearId));
      return locStateToState(stateObject, latestUI, options, entity);
    }

    return rejectWithValue(FEException.unexpected);
  }
);

export const loadActivityLogsForLatestDCForm = createAsyncThunk<
  ActivityLogResponse<ActivityLogDraftHistoryActionLogUI>[],
  string,
  {
    state: LetterOfCreditSliceState &
      DocumentCreditSliceState &
      IdentitySliceState;
  }
>(
  `${IDENTIFIER}/loadActivityLogsForLatestDCForm`,
  (linearId, { getState, rejectWithValue }) => {
    const state = getState();
    const stateObject = getStateObject(state, linearId);
    const appLinId = locEntityIdSelector(state);
    const currentIdentityAllUsers = currentIdentityAllUsersSelector(state);

    if (stateObject?._type === StateType.LOCState) {
      return getLatestDCActivityLog(appLinId).then(logs =>
        getFormActivityLogs(logs, currentIdentityAllUsers, stateObject)
      );
    }

    return rejectWithValue(FEException.unexpected);
  }
);

export const resetFormFlow = createAsyncThunk<
  Pick<DocumentCreditFlow, 'flow' | 'flowPrev' | 'flowDraft'>,
  void,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(`${IDENTIFIER}/resetFormFlow`, (_, { getState, rejectWithValue }) => {
  const stateObject = getStateObject(getState());
  const entity = getState()[LocIdentifier].entity;
  return stateObject
    ? locStateToFlowActionState(stateObject, entity)
    : rejectWithValue(FEException.unexpected);
});

export const requestConfirmation = createAsyncThunk<
  WorkflowResultPayload,
  {
    draftComment?: string;
  },
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(`${IDENTIFIER}/requestConfirmation`, ({ draftComment }, { getState }) => {
  const uuid = locEntityIdSelector(getState());
  const payload = formToPayload(undefined, draftComment);
  return requestLocConfirmation(uuid, payload).then(workflowResult =>
    handleAsyncWorkflow(workflowResult)
  );
});

export const approveOrRejectConfirmation = createAsyncThunk<
  WorkflowResultPayload,
  {
    draftComment?: string;
    reject: boolean;
  },
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/approveOrRejectConfirmation`,
  ({ draftComment, reject }, { getState }) => {
    const uuid = locEntityIdSelector(getState());
    const payload = formToPayload(undefined, draftComment);
    const confirmAction = reject
      ? rejectLocConfirmation
      : approveLocConfirmation;
    return confirmAction(uuid, payload).then(workflowResult =>
      handleAsyncWorkflow(workflowResult)
    );
  }
);

export const cancelLetterOfCredit = createAsyncThunk<
  WorkflowResultPayload,
  {
    id: string;
    draftComment?: string;
  }
>(`${IDENTIFIER}/cancelLetterOfCredit`, ({ id, draftComment }) =>
  cancelLoc(id, formToPayload(undefined, draftComment)).then(workflowResult =>
    handleAsyncWorkflow(workflowResult)
  )
);
