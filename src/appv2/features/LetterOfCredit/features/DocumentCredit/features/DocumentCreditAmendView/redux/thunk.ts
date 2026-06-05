import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  ActivityLogDraftHistoryActionLogUI,
  ActivityLogResponse,
  DataWrapper,
  FEException,
  LOCAmendmentState,
  LocAmendmentStateMarkAsIssued,
  LOCApplicationStatePost,
  LOCApplicationStatePostExtraArgs,
  StateType,
  UserParty,
  UserPartyType,
  WorkflowResultPayload
} from 'src/types';
import {
  applicantRejectAmendment,
  bankEndorseAmendment,
  bankRejectAmendment,
  beneficiaryAcceptAmendment,
  beneficiaryAcceptConclusion,
  beneficiaryRejectAmendment,
  beneficiaryRejectConclusion,
  editAmendmentToApplicant,
  editAmendmentToBeneficiary,
  editAmendmentToIssuer,
  getAmendmentActivityLog,
  getAmendmentWithDraftHistory,
  handleAsyncWorkflow,
  issuerMarkAsIssuedAmendment,
  issuerReturnAmendment
} from 'src/appv2/services';
import {
  amendmentUIByIdSelector,
  latestLocSelector,
  LetterOfCreditSliceState,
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
  DocumentCreditForm,
  DocumentCreditFormComment,
  DocumentCreditSliceState,
  IDENTIFIER,
  InitialiseAction,
  optionsSelector,
  stateUISelector
} from '../../../redux';
import { formToPayload } from '../../../api/transformToPayload';
import {
  locAmendToState,
  locAmendToFlowActionState,
  locAmendToFormDataState,
  locAmendToFormDataDefaultState,
  locAmendHistoryToCommentsState
} from '../api/transform';
import { locAmendmentIsContourApply } from 'src/appv2/utils/api/locAmendmentState';
import { uploadFilesForLocApp } from '../../DocumentCreditView/redux';

const getStateObject = (
  state: LetterOfCreditSliceState & DocumentCreditSliceState,
  linearId?: string
) => {
  const stateId = linearId ?? stateUISelector(state)?.id;
  const stateObject = stateByLinearIdSelector(stateId)(state);
  return typeof stateObject === 'undefined'
    ? stateObject
    : (stateObject as DataWrapper<LOCAmendmentState>);
};

export const loadAmendViewFormDraftComments = createAsyncThunk<
  DocumentCreditFormComment['draftComments'],
  string,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/loadAmendViewFormDraftComments`,
  (linearId, { getState, rejectWithValue }) => {
    const state = getState();
    const stateObject = getStateObject(state, linearId);

    if (stateObject?._type === StateType.LOCAmendmentState) {
      // @todo restricts on condition to fetch history.
      return getAmendmentWithDraftHistory(linearId).then(({ content }) =>
        locAmendHistoryToCommentsState(content)
      );
    }
    return rejectWithValue(FEException.unexpected);
  }
);

export const initialiseAmendViewFormDefault = createAsyncThunk<
  DocumentCreditForm | undefined,
  string,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/initialiseAmendViewFormDefault`,
  (linearId, { getState, rejectWithValue }) => {
    const state = getState();
    const stateObject = getStateObject(state, linearId);
    const latestLoc = latestLocSelector(state);

    if (stateObject?._type === StateType.LOCAmendmentState) {
      return locAmendToFormDataDefaultState(stateObject, latestLoc);
    }

    return rejectWithValue(FEException.unexpected);
  }
);

export const initialiseAmendViewForm = createAsyncThunk<
  InitialiseAction['payload'],
  string,
  {
    state: LetterOfCreditSliceState & DocumentCreditSliceState;
  }
>(
  `${IDENTIFIER}/initialiseAmendViewForm`,
  (linearId, { getState, dispatch, rejectWithValue }) => {
    const state = getState();
    const entity = getState()[LocIdentifier].entity;
    const options = optionsSelector(state);
    const stateObject = getStateObject(state, linearId);
    const latestLoc = latestLocSelector(state);
    const amendmentUI = amendmentUIByIdSelector(linearId)(state);

    if (stateObject?._type === StateType.LOCAmendmentState && amendmentUI) {
      dispatch(initialiseAmendViewFormDefault(linearId));
      dispatch(loadAmendViewFormDraftComments(linearId));
      return locAmendToState(
        stateObject,
        entity,
        latestLoc,
        amendmentUI,
        options
      );
    }
    return rejectWithValue(FEException.unexpected);
  }
);

export const loadActivityLogsForAmendViewForm = createAsyncThunk<
  ActivityLogResponse<ActivityLogDraftHistoryActionLogUI>[],
  string,
  {
    state: LetterOfCreditSliceState &
      DocumentCreditSliceState &
      IdentitySliceState;
  }
>(
  `${IDENTIFIER}/loadActivityLogsForAmendViewForm`,
  (linearId, { getState, rejectWithValue }) => {
    const state = getState();
    const stateObject = getStateObject(state, linearId);
    const amendmentUI = amendmentUIByIdSelector(linearId)(state);
    const currentIdentityAllUsers = currentIdentityAllUsersSelector(state);

    if (stateObject?._type === StateType.LOCAmendmentState && amendmentUI) {
      return getAmendmentActivityLog(linearId).then(logs =>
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
    ? locAmendToFlowActionState(stateObject, entity)
    : rejectWithValue(FEException.unexpected);
});

export const resetFormData = createAsyncThunk<
  DocumentCreditForm | undefined,
  void,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(`${IDENTIFIER}/resetFormData`, (_, { getState, rejectWithValue }) => {
  const stateObject = getStateObject(getState());
  return stateObject
    ? locAmendToFormDataState(stateObject)
    : rejectWithValue(FEException.unexpected);
});

const amendmentRequest = (
  state: LetterOfCreditSliceState & DocumentCreditSliceState,
  request: (
    ref: string,
    payload: LOCApplicationStatePost
  ) => Promise<WorkflowResultPayload>,
  args: {
    formdata?: DocumentCreditForm;
    draftComment?: string;
  } & LOCApplicationStatePostExtraArgs
) => {
  const stateObject = getStateObject(state);
  const isAmendmentStateOfApply =
    stateObject && locAmendmentIsContourApply(stateObject);
  const { formdata, draftComment, ...extraArgs } = args;
  const payload = formToPayload(formdata, draftComment, extraArgs, undefined, {
    isFormApplyTransaction: isAmendmentStateOfApply ?? false
  });
  return stateObject
    ? request(stateObject.ref, payload).then(workflowResult =>
        handleAsyncWorkflow(workflowResult)
      )
    : undefined;
};

export const endorseAmendment = createAsyncThunk<
  WorkflowResultPayload,
  {
    draftComment?: string;
  },
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/endorseAmendment`,
  (args, { getState, rejectWithValue }) =>
    amendmentRequest(getState(), beneficiaryAcceptAmendment, args) ??
    rejectWithValue(FEException.unexpected)
);

export const returnAmendment = createAsyncThunk<
  WorkflowResultPayload,
  {
    initiator: Extract<
      UserPartyType,
      'applicant' | 'beneficiary' | 'issuingBank'
    >;
    draftComment?: string;
  } & LOCApplicationStatePostExtraArgs,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/returnAmendment`,
  ({ initiator, ...args }, { getState, rejectWithValue }) =>
    amendmentRequest(
      getState(),
      initiator === UserParty.applicant
        ? applicantRejectAmendment
        : initiator === UserParty.beneficiary
        ? beneficiaryRejectAmendment
        : issuerReturnAmendment,
      args
    ) ?? rejectWithValue(FEException.unexpected)
);

export const editAmendment = createAsyncThunk<
  WorkflowResultPayload,
  {
    receiver: Extract<
      UserPartyType,
      'applicant' | 'beneficiary' | 'issuingBank'
    >;
    formdata: DocumentCreditForm;
    draftComment?: string;
  },
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/editAmendment`,
  ({ receiver, ...args }, { getState, rejectWithValue }) =>
    amendmentRequest(
      getState(),
      receiver === UserParty.applicant
        ? editAmendmentToApplicant
        : receiver === UserParty.beneficiary
        ? editAmendmentToBeneficiary
        : editAmendmentToIssuer,
      args
    ) ?? rejectWithValue(FEException.unexpected)
);

export const approveAmendment = createAsyncThunk<
  WorkflowResultPayload,
  {
    draftComment?: string;
  } & LOCApplicationStatePostExtraArgs,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/approveAmendment`,
  (args, { getState, rejectWithValue }) =>
    amendmentRequest(getState(), bankEndorseAmendment, args) ??
    rejectWithValue(FEException.unexpected)
);

export const markAmendmentAsIssued = createAsyncThunk<
  WorkflowResultPayload,
  LocAmendmentStateMarkAsIssued['args'],
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/markAmendmentAsIssued`,
  async (issuedDetails, { getState, rejectWithValue }) => {
    const stateObject = getStateObject(getState());

    let issuedDetailsWithUploadedFiles = undefined;
    if (issuedDetails.attachments) {
      issuedDetailsWithUploadedFiles = await uploadFilesForLocApp({
        filsToUpload: issuedDetails.attachments
      });
    }

    return issuedDetails && stateObject
      ? issuerMarkAsIssuedAmendment(stateObject.ref, {
          ...issuedDetails,
          args: {
            ...issuedDetails,
            attachments: issuedDetailsWithUploadedFiles
          }
        })
          .then(workflowResult => handleAsyncWorkflow(workflowResult))
          .catch(() => rejectWithValue(FEException.unexpected))
      : rejectWithValue(FEException.unexpected);
  }
);

export const rejectAmendment = createAsyncThunk<
  WorkflowResultPayload,
  {
    draftComment?: string;
  },
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/rejectAmendment`,
  (args, { getState, rejectWithValue }) =>
    amendmentRequest(getState(), bankRejectAmendment, args) ??
    rejectWithValue(FEException.unexpected)
);

export const concludeAcceptAmendment = createAsyncThunk<
  WorkflowResultPayload,
  {
    draftComment?: string;
  },
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/concludeAcceptAmendment`,
  (args, { getState, rejectWithValue }) =>
    amendmentRequest(getState(), beneficiaryAcceptConclusion, args) ??
    rejectWithValue(FEException.unexpected)
);

export const concludeRejectAmendment = createAsyncThunk<
  WorkflowResultPayload,
  {
    draftComment?: string;
  },
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/concludeRejectAmendment`,
  (args, { getState, rejectWithValue }) =>
    amendmentRequest(getState(), beneficiaryRejectConclusion, args) ??
    rejectWithValue(FEException.unexpected)
);
