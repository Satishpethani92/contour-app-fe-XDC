import { LetterOfCreditStateObjectUI } from 'src/appv2/features/LetterOfCredit/redux';
import {
  draft,
  draftAction,
  draftActionComments,
  draftIsReturned,
  draftNextAction,
  draftReturnComment
} from 'src/appv2/utils/api/draft';
import {
  locAmendmentAsyncStatus,
  locAmendmentComment,
  locAmendmentDraftFlow,
  locAmendmentDraftProps,
  locAmendmentInitiateByApplicant,
  locAmendmentIsContourApply,
  locAmendmentIsReturned,
  locAmendmentOriginalProps,
  locAmendmentPartiesMembership,
  locAmendmentPrevConfirmingBank,
  locAmendmentProps,
  locAmendmentRespondParty,
  locAmendmentResponseCodex
} from 'src/appv2/utils/api/locAmendmentState';
import {
  locStateConfirmation,
  locStateProperties,
  locStateTransactionType
} from 'src/appv2/utils/api/locState';
import { arrayUniqueBy } from 'src/appv2/utils/array';
import states from 'src/appv2/utils/status/stateTypes';
import {
  DataWrapper,
  FlowAmendment,
  LOCAmendmentState,
  LOCApplicationAggregated,
  LOCState,
  UserParty
} from 'src/types';
import { partiesToOptionsState } from '../../../api/transformOptions';
import {
  markedAsIssuedAmendmentDetails,
  stateToForm
} from '../../../api/transformToForm';
import {
  DocumentCreditFlow,
  DocumentCreditFormComment,
  DocumentCreditFormOptions,
  InitialiseAction
} from '../../../redux';
import { codexFormFlow } from '../form';
import { dataWrapperData } from 'src/appv2/utils/api/dataWrapper';

export const locAmendToCommentsState = (
  locAmend: DataWrapper<LOCAmendmentState>
): DocumentCreditFormComment['draftComments'] =>
  draftActionComments(locAmend)
    ?.filter(comment => !!comment)
    .sort((comment1, comment2) => comment2.created - comment1.created) ?? [];

export const locAmendHistoryToCommentsState = (
  locAmends: DataWrapper<LOCAmendmentState>[]
): DocumentCreditFormComment['draftComments'] =>
  arrayUniqueBy(
    locAmends.reduce(
      (comments, locAmend) => [
        ...comments,
        ...locAmendToCommentsState(locAmend)
      ],
      [] as DocumentCreditFormComment['draftComments']
    ),
    'created',
    'userDisplayedName'
  ).sort((comment1, comment2) => comment2.created - comment1.created);

export const locAmendToFlowActionState = (
  locAmend: DataWrapper<LOCAmendmentState>,
  entity: LOCApplicationAggregated
): Pick<DocumentCreditFlow, 'flow' | 'flowDraft' | 'flowPrev'> => ({
  flow:
    locAmendmentDraftFlow(locAmend) ??
    codexFormFlow[locAmendmentResponseCodex(locAmend)],
  flowDraft: draftNextAction(entity, locAmend),
  flowPrev: null
});

export const locAmendToFlowDataState = (
  locAmend: DataWrapper<LOCAmendmentState>,
  locState: DataWrapper<LOCState>,
  entity: LOCApplicationAggregated
): DocumentCreditFlow => {
  const flowdata = locAmendToFlowActionState(locAmend, entity);
  return {
    ...flowdata,
    flowCancel: null,
    flowCancelDraft: null,
    hasDraft: !!draft(locAmend),
    coDraft: [
      FlowAmendment.APPLICANT_NEGOTIATION_BY_APPLICANT,
      FlowAmendment.APPLICANT_RESPOND_BY_APPLICANT,
      FlowAmendment.APPLICANT_NEGOTIATION_BY_BENEFICIARY,
      FlowAmendment.APPLICANT_RESPOND_BY_BENEFICIARY,
      FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY,
      FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK,
      FlowAmendment.BENEFICIARY_NEGOTIATION_BY_BENEFICIARY,
      FlowAmendment.BENEFICIARY_NEGOTIATION_BY_APPLICANT,
      FlowAmendment.ISSUER_RESPOND
    ].some(flow => flow === flowdata.flow),
    pending: locAmendmentAsyncStatus(locAmend),
    returned: draftIsReturned(entity, locAmend),
    returnReason: draftReturnComment(entity, locAmend),
    respondParty: locAmendmentRespondParty(locAmend),
    createParty: locAmendmentInitiateByApplicant(locAmend)
      ? UserParty.applicant
      : UserParty.beneficiary,
    createParties: null,
    partyReturned: locAmendmentIsReturned(locAmend),
    partyReturnReason: locAmendmentComment(locAmend),
    confirmation: locStateConfirmation(locState)
  };
};

export const locAmendToFormDataState = (
  locAmend: DataWrapper<LOCAmendmentState>
) => {
  return {
    ...stateToForm(
      locAmendmentDraftProps(locAmend) ?? locAmendmentProps(locAmend),
      draftAction(locAmend),
      {
        prevConfirmingBank: locAmendmentPrevConfirmingBank(locAmend),
        originalProps: locAmendmentOriginalProps(locAmend),
        stateTransactionIsApply: locAmendmentIsContourApply(locAmend)
      }
    ),
    numberOfAmendment:
      draftAction(locAmend)?.args.numberOfAmendment ??
      dataWrapperData(locAmend)?.numberOfAmendment,
    ...(locAmendmentIsContourApply(locAmend) &&
      markedAsIssuedAmendmentDetails(locAmend, draftAction(locAmend)))
  };
};

export const locAmendToFormDataDefaultState = (
  locAmend: DataWrapper<LOCAmendmentState>,
  locState: DataWrapper<LOCState>
) => {
  return {
    ...stateToForm(
      locAmendmentOriginalProps(locAmend) ?? locStateProperties(locState),
      undefined,
      {
        stateTransactionIsApply: locAmendmentIsContourApply(locAmend)
      }
    ),
    ...(locAmendmentIsContourApply(locAmend) &&
      markedAsIssuedAmendmentDetails(locAmend, undefined))
  };
};

export const locAmendToState = (
  locAmend: DataWrapper<LOCAmendmentState>,
  entity: LOCApplicationAggregated,
  locState: DataWrapper<LOCState>,
  amendmentUI: LetterOfCreditStateObjectUI,
  options: DocumentCreditFormOptions
): InitialiseAction['payload'] => {
  const partiesMembership = locAmendmentPartiesMembership(locAmend);
  return {
    formdata: locAmendToFormDataState(locAmend),
    flowdata: locAmendToFlowDataState(locAmend, locState, entity),
    options: partiesToOptionsState(options, partiesMembership),
    stateUI: {
      id: amendmentUI.id,
      index: amendmentUI.index,
      status: amendmentUI.status,
      type: states(locAmend._type)
    },
    formType: locStateTransactionType(locState)
  };
};
