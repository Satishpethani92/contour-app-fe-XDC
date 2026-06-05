import { FlowAmendment } from 'src/types';
import {
  FormFlowMetadata,
  getAlPartyFieldsKey,
  KeyTerms,
  Banks,
  Sections,
  staticSections
} from '../../../form';
import { FormFlowAction } from './static';

const { beneficiary, issuingBank } = getAlPartyFieldsKey();

const staticFields = {
  [beneficiary.x500]: { readOnly: true },
  [issuingBank.x500]: { readOnly: true },
  [KeyTerms.amount]: { readOnly: true }
};

export const formFlow: Record<string, FormFlowMetadata> = {
  [FlowAmendment.CREATE_AMENDMENT]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.ResetChanges,
      FormFlowAction.SendToBeneficiary,
      FormFlowAction.SubmitToIssuingBank,
      FormFlowAction.SendToApplicant,
      FormFlowAction.TrackChanges
    ],
    fields: {
      ...staticFields,
      [Banks.issuedLCAttachments]: { hidden: true },
      [Banks.issuedAttachmentDetails]: { hidden: true }
    },
    sections: {
      ...staticSections,
      [Sections.banks]: { showAlerts: true },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: false
  },
  [FlowAmendment.PROPOSE_AMENDMENT_TO_BENEFICIARY]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.ResetChanges,
      FormFlowAction.SendToBeneficiary,
      FormFlowAction.SubmitToIssuingBank
    ],
    fields: staticFields,
    sections: {
      ...staticSections,
      [Sections.banks]: { showAlerts: true },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: false
  },
  [FlowAmendment.PROPOSE_AMENDMENT_TO_ISSUING_BANK]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.ResetChanges,
      FormFlowAction.SendToBeneficiary,
      FormFlowAction.SubmitToIssuingBank
    ],
    fields: staticFields,
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: false
  },
  [FlowAmendment.PROPOSE_AMENDMENT_TO_APPLICANT]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.ResetChanges,
      FormFlowAction.SendToApplicant
    ],
    fields: staticFields,
    sections: {
      ...staticSections,
      [Sections.banks]: { showAlerts: true },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: false
  }
};
