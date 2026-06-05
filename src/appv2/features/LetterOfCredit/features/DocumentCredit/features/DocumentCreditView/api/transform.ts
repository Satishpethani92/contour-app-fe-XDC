import {
  DataWrapper,
  FlowApplicationDraft,
  LOCApplicationAggregated,
  LOCApplicationState,
  LOCState,
  Nullable,
  UserParty
} from 'src/types';
import { arrayUniqueBy } from 'src/appv2/utils/array';
import { isEmpty } from 'src/appv2/utils/validation';
import {
  draftIsReturned,
  draftReturnComment,
  draftProperties,
  draft,
  draftIsAmendment,
  draftAction,
  draftIsCancellation,
  draftNextAction
} from 'src/appv2/utils/api/draft';
import {
  locAppDraftComments,
  locAppStateRespondParty,
  locAppLcResponseCodex,
  locAppAsyncStatus,
  locAppFlowEnhance,
  locAppComment,
  locAppIssueDate,
  locAppPartiesMembership,
  locAppOriginalProps,
  locAppWaiver,
  locAppIsReturned,
  locAppStateData,
  locAppType
} from 'src/appv2/utils/api/locApplicationState';
import {
  locStateConfirmation,
  locStateIssueDate,
  locStatePartiesMembership,
  locStateProperties
} from 'src/appv2/utils/api/locState';
import states from 'src/appv2/utils/status/stateTypes';
import { LetterOfCreditStateObjectUI } from 'src/appv2/features/LetterOfCredit/redux';
import {
  DocumentCreditFlow,
  DocumentCreditFormComment,
  DocumentCreditFormOptions,
  InitialiseAction
} from '../../../redux';
import { partiesToOptionsState } from '../../../api/transformOptions';
import { locStateToFlowDataState } from '../../DocumentCreditLatest/api/transform';
import { stateToForm } from '../../../api/transformToForm';
import { codexFormFlow } from '../form';

const isApplicationDraft = (locApp: DataWrapper<LOCApplicationState>) => {
  const isAmendmentDraft = draftIsAmendment(locApp);
  const isCancellationDraft = draftIsCancellation(locApp);
  return !isAmendmentDraft && !isCancellationDraft;
};

export const locAppToCommentsState = (
  locApp: DataWrapper<LOCApplicationState>
): DocumentCreditFormComment['draftComments'] => {
  return isApplicationDraft(locApp)
    ? locAppDraftComments(locApp)
        ?.filter(comment => !!comment)
        .sort((comment1, comment2) => comment2.created - comment1.created) ?? []
    : [];
};

export const locAppHistoryToCommentsState = (
  locApps: DataWrapper<LOCApplicationState>[]
): DocumentCreditFormComment['draftComments'] =>
  arrayUniqueBy(
    locApps.reduce(
      (comments, locApp) => [...comments, ...locAppToCommentsState(locApp)],
      [] as DocumentCreditFormComment['draftComments']
    ),
    'created',
    'userDisplayedName'
  ).sort((comment1, comment2) => comment2.created - comment1.created);

export const locAppToFlowActionState = (
  locApp: DataWrapper<LOCApplicationState>,
  entity: LOCApplicationAggregated
): Pick<DocumentCreditFlow, 'flow' | 'flowDraft' | 'flowPrev'> => {
  return {
    flow: isApplicationDraft(locApp)
      ? locAppFlowEnhance(entity, locApp) ??
        codexFormFlow[locAppLcResponseCodex(locApp)]
      : undefined,
    flowDraft: isApplicationDraft(locApp)
      ? draftNextAction(entity, locApp)
      : undefined,
    flowPrev: null
  };
};

export const locAppToFlowDataState = (
  locApp: DataWrapper<LOCApplicationState>,
  entity: LOCApplicationAggregated,
  locState: Nullable<DataWrapper<LOCState>>
): DocumentCreditFlow => {
  const isAppDraft = isApplicationDraft(locApp);
  const flowdata = locAppToFlowActionState(locApp, entity);
  return {
    ...flowdata,
    flowCancel: null,
    flowCancelDraft: null,
    hasDraft: isAppDraft ? !!draft(locApp) : false,
    coDraft: [
      FlowApplicationDraft.BENEFICIARY_RESPOND,
      FlowApplicationDraft.APPLICANT_RESPOND_FROM_BENEFICIARY,
      FlowApplicationDraft.APPLICANT_RESPOND_FROM_ISSUING_BANK,
      FlowApplicationDraft.ISSUE_APPLICATION
    ].some(flow => flow === flowdata.flow),
    pending: locAppAsyncStatus(locApp),
    returned: isAppDraft ? draftIsReturned(entity, locApp) : false,
    returnReason: isAppDraft ? draftReturnComment(entity, locApp) : undefined,
    respondParty: locAppStateRespondParty(locApp),
    createParty: UserParty.applicant,
    createParties: undefined,
    partyReturned: locAppIsReturned(locApp),
    partyReturnReason: locAppComment(locApp),
    confirmation: locState ? locStateConfirmation(locState) : false
  };
};

export const locAppToFormDataState = (
  locApp: DataWrapper<LOCApplicationState>
) => {
  const draftProps = draftProperties(locApp);
  return stateToForm(
    isApplicationDraft(locApp) && !isEmpty(draftProps)
      ? draftProps
      : locAppOriginalProps(locApp),
    draftAction(locApp),
    { issueDate: locAppIssueDate(locApp), waiver: locAppWaiver(locApp) }
  );
};

export const locAppToFormDataDefaultState = (
  locApp: DataWrapper<LOCApplicationState>
) => {
  return stateToForm(locAppOriginalProps(locApp), undefined, {
    waiver: locAppStateData(locApp)?.waiver
  });
};

export const locAppToState = (
  locApp: DataWrapper<LOCApplicationState>,
  locState: Nullable<DataWrapper<LOCState>>,
  originalUI: LetterOfCreditStateObjectUI,
  options: DocumentCreditFormOptions,
  entity: LOCApplicationAggregated
): InitialiseAction['payload'] => {
  const partiesMembership = locAppPartiesMembership(locApp);
  return {
    formdata: locAppToFormDataState(locApp),
    flowdata: locAppToFlowDataState(locApp, entity, locState),
    options: partiesToOptionsState(options, partiesMembership),
    stateUI: {
      id: originalUI.id,
      index: originalUI.index,
      status: originalUI.status,
      type: states(locApp._type)
    },
    formType: locAppType(locApp, originalUI.drafting)
  };
};

export const locStateToState = (
  locState: DataWrapper<LOCState>,
  originalUI: LetterOfCreditStateObjectUI,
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
      id: originalUI.id,
      index: originalUI.index,
      status: originalUI.status,
      type: states(locState._type)
    }
  };
};
