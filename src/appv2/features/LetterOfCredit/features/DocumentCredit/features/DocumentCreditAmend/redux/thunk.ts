import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  DataWrapper,
  DcFlowType,
  FEException,
  LOCApplicationStatePost,
  LOCState,
  StateType,
  UserParty,
  UserPartyType,
  WorkflowResultPayload
} from 'src/types';
import {
  handleAsyncWorkflow,
  proposeAmendmentToApplicant,
  proposeAmendmentToBeneficiary,
  proposeAmendmentToIssuer
} from 'src/appv2/services';
import {
  LetterOfCreditSliceState,
  locEntityIdSelector,
  stateByLinearIdSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import {
  DocumentCreditForm,
  DocumentCreditSliceState,
  formTypeSelector,
  IDENTIFIER,
  InitialiseAction,
  optionsSelector,
  stateUISelector
} from '../../../redux';
import { formToPayload } from '../../../api/transformToPayload';
import { locStateToState, locStateToFormDataState } from '../api/transform';
import { KeyTerms } from '../../../form';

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

export const initialiseAmendFormDefault = createAsyncThunk<
  DocumentCreditForm | undefined,
  string,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/initialiseAmendFormDefault`,
  async (linearId, { getState, rejectWithValue }) => {
    const state = getState();
    const stateObject = getStateObject(state, linearId);

    if (stateObject?._type === StateType.LOCState) {
      return {
        ...locStateToFormDataState(stateObject),
        [KeyTerms.issueDateAndTime]: '',
        [KeyTerms.issuedTimeZone]: ''
      };
    }

    return rejectWithValue(FEException.unexpected);
  }
);

export const initialiseAmendForm = createAsyncThunk<
  InitialiseAction['payload'],
  string,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/initialiseAmendForm`,
  async (linearId, { dispatch, getState, rejectWithValue }) => {
    const state = getState();
    const options = optionsSelector(state);
    const stateObject = getStateObject(state, linearId);

    if (stateObject?._type === StateType.LOCState) {
      dispatch(initialiseAmendFormDefault(linearId));
      return {
        ...locStateToState(stateObject, options),
        formdata: {
          ...locStateToFormDataState(stateObject),
          // DC Issued date and timezone not relevant for amendment
          [KeyTerms.issueDateAndTime]: '',
          [KeyTerms.issuedTimeZone]: ''
        }
      };
    }

    return rejectWithValue(FEException.unexpected);
  }
);

export const resetFormData = createAsyncThunk<
  DocumentCreditForm | undefined,
  void,
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(`${IDENTIFIER}/resetFormData`, (_, { getState, rejectWithValue }) => {
  const stateObject = getStateObject(getState());
  return stateObject
    ? locStateToFormDataState(stateObject)
    : rejectWithValue(FEException.unexpected);
});

const partyServices: Record<
  string,
  (
    id: string,
    payload: LOCApplicationStatePost
  ) => Promise<WorkflowResultPayload>
> = {
  [UserParty.applicant]: proposeAmendmentToApplicant,
  [UserParty.beneficiary]: proposeAmendmentToBeneficiary,
  [UserParty.issuingBank]: proposeAmendmentToIssuer
};

export const proposeAmendment = createAsyncThunk<
  WorkflowResultPayload,
  {
    party: UserPartyType;
    formdata: DocumentCreditForm;
    draftComment?: string;
  },
  { state: LetterOfCreditSliceState & DocumentCreditSliceState }
>(
  `${IDENTIFIER}/proposeAmendment`,
  ({ party, formdata, draftComment }, { getState, rejectWithValue }) => {
    const uuid = locEntityIdSelector(getState());
    const formType = formTypeSelector(getState());
    const service = partyServices[party];

    if (!uuid || !service) {
      return rejectWithValue(FEException.unexpected);
    }

    const payload = formToPayload(
      formdata,
      draftComment,
      undefined,
      undefined,
      {
        isFormApplyTransaction: formType === DcFlowType.APPLY
      }
    );
    return service(uuid, payload).then(workflowResult =>
      handleAsyncWorkflow(workflowResult)
    );
  }
);
