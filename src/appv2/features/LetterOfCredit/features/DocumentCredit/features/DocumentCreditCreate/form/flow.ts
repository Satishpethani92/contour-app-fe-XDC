import { FlowApplicationDraft } from 'src/types';
import { FormFlowMetadata, Sections, staticSections } from '../../../form';
import { FormFlowAction } from './static';

export const formFlow: Record<string, FormFlowMetadata> = {
  [FlowApplicationDraft.CREATE_APPLICATION]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.SaveAsTemplate,
      FormFlowAction.SendToBeneficiary,
      FormFlowAction.SubmitToIssuingBank
    ],
    sections: {
      ...staticSections,
      [Sections.comments]: { readOnly: false },
      [Sections.corporates]: {
        ...staticSections?.corporates,
        showAlerts: true
      },
      [Sections.banks]: {
        ...staticSections?.banks,
        showAlerts: true
      }
    },
    readOnly: false
  },
  [FlowApplicationDraft.SEND_APPLICATION_TO_BENEFICIARY]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.SaveAsTemplate,
      FormFlowAction.SendToBeneficiary,
      FormFlowAction.SubmitToIssuingBank
    ],
    sections: {
      ...staticSections,
      [Sections.banks]: { showAlerts: true },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: false
  },
  [FlowApplicationDraft.SUBMIT_APPLICATION_TO_ISSUING_BANK]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.SaveAsTemplate,
      FormFlowAction.SendToBeneficiary,
      FormFlowAction.SubmitToIssuingBank
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: false
  }
};
