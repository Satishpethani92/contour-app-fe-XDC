import {
  FlowApplicationDraft,
  FlowApplicationDraftType,
  UserParty,
  UserPartyType
} from 'src/types';
import { FormFlowMetadata, Sections, staticSections } from '../../../form';
import { FormFlowAction } from './static';

export const formFlow: Record<string, FormFlowMetadata> = {
  [FlowApplicationDraft.LOC_AMEND_PRESENT_REQUEST]: {
    actions: [
      FormFlowAction.Cancellation,
      FormFlowAction.RequestConfirmation,
      FormFlowAction.CreateAmendment,
      FormFlowAction.CreatePresentation
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowApplicationDraft.LOC_AMEND_PRESENT]: {
    actions: [
      FormFlowAction.Cancellation,
      FormFlowAction.CreateAmendment,
      FormFlowAction.CreatePresentation
    ],
    sections: staticSections,
    readOnly: true
  },
  [FlowApplicationDraft.LOC_REQUEST_CONFIRMATION]: {
    actions: [FormFlowAction.Cancellation],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowApplicationDraft.LOC_CONFIRMING_BANK_RESPOND]: {
    actions: [
      FormFlowAction.Cancellation,
      FormFlowAction.RequestReject,
      FormFlowAction.RequestApprove
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowApplicationDraft.LOC_APPROVE_CONFIRMATION]: {
    actions: [FormFlowAction.Cancellation],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowApplicationDraft.LOC_REJECT_CONFIRMATION]: {
    actions: [FormFlowAction.Cancellation],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowApplicationDraft.LOC_CANCEL]: {
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  }
};

export const codexFormFlow: Record<string, FlowApplicationDraftType> = {
  '.A': FlowApplicationDraft.LOC_AMEND_PRESENT,
  '.R': FlowApplicationDraft.LOC_AMEND_PRESENT_REQUEST,
  AR: FlowApplicationDraft.LOC_CONFIRMING_BANK_RESPOND
};

export const flowReceiveParty: Record<string, UserPartyType | UserPartyType[]> =
  {
    [FlowApplicationDraft.LOC_REQUEST_CONFIRMATION]: UserParty.confirmingBank
  };
