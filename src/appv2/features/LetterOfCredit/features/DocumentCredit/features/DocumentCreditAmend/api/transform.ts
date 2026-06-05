import { DataWrapper, FlowAmendment, LOCState, UserParty } from 'src/types';
import states from 'src/appv2/utils/status/stateTypes';
import {
  locStateConfirmation,
  locStateId,
  locStateIssueDate,
  locStatePartiesMembership,
  locStateProperties,
  locStateTransactionType,
  locStateIsContourApply
} from 'src/appv2/utils/api/locState';
import {
  DocumentCreditFlow,
  DocumentCreditFormOptions,
  InitialiseAction
} from '../../../redux';
import { stateToForm } from '../../../api/transformToForm';
import { partiesToOptionsState } from '../../../api/transformOptions';

export const amendFlowDataState = (
  locState: DataWrapper<LOCState>
): DocumentCreditFlow => ({
  flow: FlowAmendment.CREATE_AMENDMENT,
  flowPrev: undefined,
  flowDraft: undefined,
  flowCancel: undefined,
  flowCancelDraft: undefined,
  hasDraft: false,
  coDraft: false,
  pending: undefined,
  returned: false,
  returnReason: undefined,
  respondParty: undefined,
  createParty: undefined,
  createParties: [UserParty.applicant, UserParty.beneficiary],
  partyReturned: false,
  partyReturnReason: undefined,
  confirmation: locStateConfirmation(locState)
});

export const locStateToFormDataState = (locState: DataWrapper<LOCState>) =>
  stateToForm(locStateProperties(locState), undefined, {
    issueDate: locStateIssueDate(locState),
    stateTransactionIsApply: locStateIsContourApply(locState)
  });

export const locStateToState = (
  locState: DataWrapper<LOCState>,
  options: DocumentCreditFormOptions
): InitialiseAction['payload'] => {
  const partiesMembership = locStatePartiesMembership(locState);
  return {
    formdata: locStateToFormDataState(locState),
    flowdata: amendFlowDataState(locState),
    options: partiesToOptionsState(options, partiesMembership),
    stateUI: {
      id: locStateId(locState),
      index: undefined,
      status: undefined,
      type: states(locState._type)
    },
    formType: locStateTransactionType(locState)
  };
};
