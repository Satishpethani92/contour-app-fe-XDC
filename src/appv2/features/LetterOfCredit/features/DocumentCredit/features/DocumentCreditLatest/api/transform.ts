import {
  DataWrapper,
  LOCApplicationAggregated,
  LOCApplicationState,
  LOCState,
  UserParty
} from 'src/types';
import { arrayUniqueBy } from 'src/appv2/utils/array';
import {
  draftIsReturned,
  draftReturnComment,
  draft,
  draftActionComments,
  draftIsPresentation,
  draftIsCancellation,
  draftNextAction
} from 'src/appv2/utils/api/draft';
import states from 'src/appv2/utils/status/stateTypes';
import {
  locStateAsyncStatus,
  locStateIssueDate,
  locStatePartiesMembership,
  locStateProperties,
  locStateCodex,
  locStateDraftFlow,
  locStateRespondParty,
  locStateConfirmation
} from 'src/appv2/utils/api/locState';
import {
  locAppAsyncStatus,
  locAppDraftComments,
  locAppFlowEnhance,
  locAppStateRespondParty
} from 'src/appv2/utils/api/locApplicationState';
import { LetterOfCreditStateObjectUI } from 'src/appv2/features/LetterOfCredit/redux';
import {
  DocumentCreditFlow,
  DocumentCreditFormComment,
  DocumentCreditFormOptions,
  InitialiseAction
} from '../../../redux';
import { stateToForm } from '../../../api/transformToForm';
import { partiesToOptionsState } from '../../../api/transformOptions';
import { codexFormFlow } from '../form';

export const locStateToCommentsState = (
  locState: DataWrapper<LOCState>
): DocumentCreditFormComment['draftComments'] => {
  const isPresentationDraft = draftIsPresentation(locState);
  return isPresentationDraft
    ? []
    : draftActionComments(locState)
        ?.filter(comment => !!comment)
        .sort((comment1, comment2) => comment2.created - comment1.created) ??
        [];
};

export const locStateHistoryToCommentsState = (
  locStates: DataWrapper<LOCState>[]
): DocumentCreditFormComment['draftComments'] =>
  arrayUniqueBy(
    locStates.reduce(
      (comments, locState) => [
        ...comments,
        ...locStateToCommentsState(locState)
      ],
      [] as DocumentCreditFormComment['draftComments']
    ),
    'created',
    'userDisplayedName'
  ).sort((comment1, comment2) => comment2.created - comment1.created);

export const locAppToCommentsState = (
  locApp: DataWrapper<LOCApplicationState>
): DocumentCreditFormComment['draftComments'] => {
  return locApp && draftIsCancellation(locApp)
    ? locAppDraftComments(locApp)?.filter(comment => !!comment) ?? []
    : [];
};

export const locStateToFlowActionState = (
  locState: DataWrapper<LOCState>,
  entity: LOCApplicationAggregated
): Pick<DocumentCreditFlow, 'flow' | 'flowDraft' | 'flowPrev'> => {
  const isPresentationDraft = draftIsPresentation(locState);
  return {
    flow: locStateDraftFlow(locState) ?? codexFormFlow[locStateCodex(locState)],
    flowDraft: isPresentationDraft
      ? undefined
      : draftNextAction(entity, locState),
    flowPrev: null
  };
};

export const locAppToCancelFlowState = (
  entity: LOCApplicationAggregated,
  locApp?: DataWrapper<LOCApplicationState>
): Partial<DocumentCreditFlow> => {
  return locApp && draftIsCancellation(locApp)
    ? {
        flowCancel: locAppFlowEnhance(entity, locApp),
        flowCancelDraft: draftNextAction(entity, locApp),
        hasDraft: !!draft(locApp),
        pending: locAppAsyncStatus(locApp),
        returned: draftIsReturned(entity, locApp),
        returnReason: draftReturnComment(entity, locApp),
        respondParty: locAppStateRespondParty(locApp)
      }
    : {};
};

export const locStateToFlowDataState = (
  locState: DataWrapper<LOCState>,
  entity: LOCApplicationAggregated
): DocumentCreditFlow => {
  const isPresentationDraft = draftIsPresentation(locState);
  return {
    ...locStateToFlowActionState(locState, entity),
    flowCancel: null,
    flowCancelDraft: null,
    hasDraft: isPresentationDraft ? false : !!draft(locState),
    coDraft: false,
    pending: locStateAsyncStatus(locState),
    returned: isPresentationDraft ? false : draftIsReturned(entity, locState),
    returnReason: isPresentationDraft
      ? undefined
      : draftReturnComment(entity, locState),
    respondParty: locStateRespondParty(locState),
    createParty: UserParty.beneficiary,
    createParties: [
      UserParty.applicant,
      UserParty.beneficiary,
      UserParty.issuingBank
    ],
    partyReturned: false,
    partyReturnReason: null,
    confirmation: locStateConfirmation(locState)
  };
};

export const locStateToState = (
  locState: DataWrapper<LOCState>,
  latestUI: LetterOfCreditStateObjectUI,
  options: DocumentCreditFormOptions,
  entity: LOCApplicationAggregated
): InitialiseAction['payload'] => {
  const partiesMembership = locStatePartiesMembership(locState);
  return {
    formdata: stateToForm(locStateProperties(locState), undefined, {
      issueDate: locStateIssueDate(locState)
    }),
    flowdata: locStateToFlowDataState(locState, entity),
    options: partiesToOptionsState(options, partiesMembership),
    stateUI: {
      id: latestUI.id,
      index: latestUI.index,
      status: latestUI.status,
      type: states(locState._type)
    }
  };
};
