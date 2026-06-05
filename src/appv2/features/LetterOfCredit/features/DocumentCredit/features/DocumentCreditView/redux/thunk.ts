/* eslint-disable @typescript-eslint/ban-ts-comment */
import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  ActivityLogDraftHistoryActionLogUI,
  ActivityLogResponse,
  Attachment,
  DataWrapper,
  DcFlowType,
  FEException,
  LOCApplicationState,
  LOCApplicationStatePost,
  LOCApplicationStatePostExtraArgs,
  StateType,
  UserParty,
  UserPartyType,
  WorkflowResultPayload
} from 'src/types';
import {
  updateLocApplication,
  handleAsyncWorkflow,
  cancelLocApplication,
  issuerApproveLocApplication,
  issuerRejectLocApplication,
  confirmerAdviseLocApplication,
  confirmerRejectLocApplication,
  nominaterApproveLocApplication,
  nominaterRejectLocApplication,
  adviserApproveLocApplication,
  adviserRejectLocApplication,
  getOriginalDCActivityLog,
  getLocApplicationWithDraftHistory,
  issuerMarkAsIssuedLocApplication,
  uploadFiles
} from 'src/appv2/services';
import {
  LetterOfCreditSliceState,
  IDENTIFIER as LocIdentifier,
  locEntityIdSelector,
  originalLocSelector,
  originalUISelector,
  stateByLinearIdSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import {
  locAppIssueDate,
  locAppType
} from 'src/appv2/utils/api/locApplicationState';
import { draftProperties } from 'src/appv2/utils/api/draft';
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
  formTypeSelector,
  IDENTIFIER,
  InitialiseAction,
  locAppReferenceSelector,
  locAppSelector,
  optionsSelector,
  stateUISelector
} from '../../../redux';
import { formToPayload } from '../../../api/transformToPayload';
import {
  locAppToState,
  locAppToFlowActionState,
  locAppToFormDataState,
  locStateToState,
  locAppHistoryToCommentsState,
  locAppToFormDataDefaultState
} from '../api/transform';
import { isEqual, omit } from 'lodash';
import { fileFormData } from 'src/appv2/utils/file';

const getStateObject = (
  state: LetterOfCreditSliceState & DocumentCreditSliceState,
  linearId?: string
) => {
  const stateId = linearId ?? stateUISelector(state)?.id;
  const stateObject = stateByLinearIdSelector(stateId)(state);
  return typeof stateObject === 'undefined'
    ? stateObject
    : (stateObject as DataWrapper<LOCApplicationState>);
};

export const initialiseViewFormDefault = createAsyncThunk<
  DocumentCreditForm | undefined,
  DataWrapper<LOCApplicationState>[],
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(`${IDENTIFIER}/initialiseViewFormDefault`, content => {
  // History API latest state is not always the latest locApp state
  // Temporary fix to handle the mismatch
  // @todo Analyse and implement proper fix
  const latestLocAppState: any = content.pop();
  const latestLocAppStateFromHistory = content[content.length - 1];

  // Latest history has draft props, store data props as default for MCA changes.
  if (
    !!draftProperties(latestLocAppStateFromHistory) &&
    !!draftProperties(latestLocAppState)
  )
    return locAppToFormDataDefaultState(latestLocAppStateFromHistory);

  // First locAppState for initial beneficiary co-draft
  if (content.length === 1)
    return locAppToFormDataState(latestLocAppStateFromHistory);

  const filteredHistory = content.filter(state => !state.drafts);

  function omitMembershipSnapshot(obj: DataWrapper<LOCApplicationState>) {
    return omit(obj, '_data.props.membershipSnapshot');
  }
  /** Handle latestLocAppState and latestLocAppStateFromHistory mismatch
   * and omitMembership while comparing due to snapshot timestamp inconsistency.
   **/
  if (
    isEqual(
      omitMembershipSnapshot(latestLocAppState),
      omitMembershipSnapshot(filteredHistory[filteredHistory.length - 1])
    )
  ) {
    return locAppToFormDataState(
      filteredHistory[filteredHistory.length - 2] ?? filteredHistory[0]
    );
  }
  return locAppToFormDataState(latestLocAppState);
});

export const loadViewFormDraftComments = createAsyncThunk<
  DocumentCreditFormComment['draftComments'],
  string,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/loadViewFormDraftComments`,
  async (linearId, { dispatch, getState, rejectWithValue }) => {
    const state = getState();
    const stateObject = getStateObject(state, linearId);

    if (stateObject?._type === StateType.LOCApplicationState) {
      // @todo restricts on condition to fetch history.
      return getLocApplicationWithDraftHistory(linearId).then(({ content }) => {
        // For DC, only supports default form value up-to issued.
        if (!locAppIssueDate(stateObject)) {
          // Quick fix to handle the mismatch between locAppstate and latest history state.
          content.push(stateObject);
          dispatch(initialiseViewFormDefault(content));
        }
        return locAppHistoryToCommentsState(content);
      });
    }
    return rejectWithValue(FEException.unexpected);
  }
);

export const initialiseViewForm = createAsyncThunk<
  InitialiseAction['payload'],
  string,
  {
    state: LetterOfCreditSliceState & DocumentCreditSliceState;
  }
>(
  `${IDENTIFIER}/initialiseViewForm`,
  (linearId, { getState, dispatch, rejectWithValue }) => {
    const state = getState();
    const options = optionsSelector(state);
    const stateObject = getStateObject(state, linearId);
    const originalLoc = originalLocSelector(state);
    const originalUI = originalUISelector(state);
    const entity = getState()[LocIdentifier].entity;

    if (stateObject?._type === StateType.LOCApplicationState && originalUI) {
      dispatch(loadViewFormDraftComments(linearId));
      return locAppToState(
        stateObject,
        originalLoc,
        originalUI,
        options,
        entity
      );
    }
    if (stateObject?._type === StateType.LOCState && originalUI) {
      // @ts-ignore type is DataWrapper<LOCState>
      return locStateToState(stateObject, originalUI, options, entity);
    }
    return rejectWithValue(FEException.unexpected);
  }
);

export const loadActivityLogsForDCView = createAsyncThunk<
  ActivityLogResponse<ActivityLogDraftHistoryActionLogUI>[],
  string,
  {
    state: LetterOfCreditSliceState &
      DocumentCreditSliceState &
      IdentitySliceState;
  }
>(
  `${IDENTIFIER}/loadActivityLogsForDCView`,
  (linearId, { getState, rejectWithValue }) => {
    const state = getState();
    const stateObject = getStateObject(state, linearId);
    const appLinId = locEntityIdSelector(state);
    const currentIdentityAllUsers = currentIdentityAllUsersSelector(state);

    if (
      stateObject?._type === StateType.LOCApplicationState ||
      stateObject?._type === StateType.LOCState
    ) {
      return getOriginalDCActivityLog(appLinId).then(logs =>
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
    ? locAppToFlowActionState(stateObject, entity)
    : rejectWithValue(FEException.unexpected);
});

export const resetFormData = createAsyncThunk<
  DocumentCreditForm | undefined,
  void,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(`${IDENTIFIER}/resetFormData`, (_, { getState, rejectWithValue }) => {
  const state = getState();
  const stateObject = getStateObject(state);
  const locApp = locAppSelector(state);
  return stateObject
    ? {
        ...locAppToFormDataState(stateObject),
        formType: locAppType(locApp, !!draftProperties(locApp))
      }
    : rejectWithValue(FEException.unexpected);
});

// Todo: Error handling
export const uploadFilesForLocApp = async ({
  filsToUpload
}: {
  filsToUpload: File[];
}) => {
  const documentAttachments = await Promise.all(
    filsToUpload.map(file => {
      return uploadFiles(fileFormData(file)).then(hash => {
        return { id: hash, name: file.name } as Attachment;
      });
    })
  );
  return documentAttachments;
};

export const updateDC = createAsyncThunk<
  WorkflowResultPayload,
  {
    formdata: DocumentCreditForm;
    draftComment?: string;
    bypass?: boolean;
  } & LOCApplicationStatePostExtraArgs,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/updateDC`,
  (
    { formdata, draftComment, bypass, ...extraArgs },
    { getState, rejectWithValue }
  ) => {
    const locAppRef = locAppReferenceSelector(getState());
    const payload = formToPayload(
      formdata,
      draftComment,
      extraArgs,
      undefined,
      { fallback: false, empty: false }
    );
    return locAppRef
      ? updateLocApplication(locAppRef, payload, bypass).then(workflowResult =>
          handleAsyncWorkflow(workflowResult)
        )
      : rejectWithValue(FEException.unexpected);
  }
);

export const cancelDC = createAsyncThunk<
  WorkflowResultPayload,
  {
    draftComment?: string;
  } & LOCApplicationStatePostExtraArgs,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/createDC`,
  ({ draftComment, ...extraArgs }, { getState, rejectWithValue }) => {
    const locAppRef = locAppReferenceSelector(getState());
    const payload = formToPayload(undefined, draftComment, extraArgs);
    return locAppRef
      ? cancelLocApplication(locAppRef, payload).then(workflowResult =>
          handleAsyncWorkflow(workflowResult)
        )
      : rejectWithValue(FEException.unexpected);
  }
);

export const issueOrRejectDC = createAsyncThunk<
  WorkflowResultPayload,
  {
    formdata: DocumentCreditForm;
    draftComment?: string;
  } & LOCApplicationStatePostExtraArgs,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/issueOrRejectDC`,
  async (
    { formdata, draftComment, ...extraArgs },
    { getState, rejectWithValue }
  ) => {
    const locAppRef = locAppReferenceSelector(getState());
    const isApplyDC = formTypeSelector(getState()) === DcFlowType.APPLY;

    if (!locAppRef) {
      return rejectWithValue(FEException.unexpected);
    }
    let extraArgsWithUploadedFiles = {};
    // Apply Flow: upload files if any when marking it as issued
    if (isApplyDC && extraArgs.clause?.attachments?.length) {
      const files = await uploadFilesForLocApp({
        filsToUpload: extraArgs.clause.attachments
      });
      extraArgsWithUploadedFiles = {
        ...extraArgs,
        clause: {
          ...extraArgs.clause,
          attachments: files
        }
      };
    }

    const payload = formToPayload(
      formdata,
      draftComment,
      { ...extraArgs, ...extraArgsWithUploadedFiles },
      true,
      {
        empty: !!extraArgs.lcReference
      }
    );

    const issueAction = extraArgs.lcReference
      ? isApplyDC
        ? issuerMarkAsIssuedLocApplication
        : issuerApproveLocApplication
      : issuerRejectLocApplication;

    return issueAction(locAppRef, payload).then(workflowResult =>
      handleAsyncWorkflow(workflowResult)
    );
  }
);

const partyServices: Record<
  string,
  ((
    ref: string,
    payload: LOCApplicationStatePost,
    confirm?: boolean
  ) => Promise<WorkflowResultPayload>)[]
> = {
  [UserParty.confirmingBank]: [
    confirmerAdviseLocApplication,
    confirmerRejectLocApplication
  ],
  [UserParty.availableWithBank]: [
    nominaterApproveLocApplication,
    nominaterRejectLocApplication
  ],
  [UserParty.advisingBank]: [
    adviserApproveLocApplication,
    adviserRejectLocApplication
  ]
};

export const adviseOrRejectDC = createAsyncThunk<
  WorkflowResultPayload,
  {
    party: UserPartyType;
    draftComment?: string;
  } & LOCApplicationStatePostExtraArgs,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/adviseOrRejectDC`,
  ({ party, draftComment, ...extraArgs }, { getState, rejectWithValue }) => {
    const locAppRef = locAppReferenceSelector(getState());
    const service = partyServices[party];

    if (!locAppRef || !service) {
      return rejectWithValue(FEException.unexpected);
    }

    const payload = formToPayload(undefined, draftComment, extraArgs);

    const adviseAction = extraArgs.lcReference ? service[0] : service[1];

    return adviseAction(locAppRef, payload, extraArgs.withConfirmation).then(
      workflowResult => handleAsyncWorkflow(workflowResult)
    );
  }
);
