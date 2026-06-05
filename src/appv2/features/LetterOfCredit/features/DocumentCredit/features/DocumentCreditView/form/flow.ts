import {
  FlowApplicationDraft,
  FlowApplicationDraftType,
  UserParty,
  UserPartyType
} from 'src/types';
import {
  FormFlowMetadata,
  getAlPartyFieldsKey,
  Sections,
  staticSections,
  Banks,
  FormValueDefaultBaseline
} from '../../../form';
import { FormFlowAction } from './static';

const { beneficiary, issuingBank } = getAlPartyFieldsKey();

export const formFlow: Record<string, FormFlowMetadata> = {
  [FlowApplicationDraft.SEND_APPLICATION_TO_BENEFICIARY]: {
    sections: {
      ...staticSections,
      [Sections.corporates]: {
        ...staticSections?.corporates,
        showAlerts: true
      },
      [Sections.banks]: {
        ...staticSections?.banks,
        showAlerts: true
      },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: false
  },
  [FlowApplicationDraft.SUBMIT_APPLICATION_TO_ISSUING_BANK]: {
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: false
  },
  [FlowApplicationDraft.APPLICANT_RESPOND_FROM_ISSUING_BANK]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.ApplicationDiscard,
      FormFlowAction.FlowActions,
      FormFlowAction.ReSendToBeneficiary
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true,
    trackChangeEligibleParties: [UserParty.applicant]
  },
  [FlowApplicationDraft.APPLICANT_RESPOND_FROM_BENEFICIARY]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.ApplicationDiscard,
      FormFlowAction.FlowActions,
      FormFlowAction.ReSubmitToIssuingBank
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true,
    trackChangeEligibleParties: [UserParty.applicant]
  },
  [FlowApplicationDraft.DISCARD_APPLICATION]: {
    sections: staticSections,
    readOnly: true
  },
  [FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_APPLICANT]: {
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.ApplicationDiscard,
      FormFlowAction.FlowActions,
      FormFlowAction.ReSubmitToIssuingBank
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK_DRAFT_RETURN]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.ReSubmitToIssuingBank,
      FormFlowAction.TrackChanges
    ],
    fields: {
      [beneficiary.x500]: { readOnly: true },
      [issuingBank.x500]: { readOnly: true }
    },
    sections: {
      ...staticSections,
      [Sections.corporates]: {
        ...staticSections?.corporates,
        showAlerts: true
      },
      [Sections.banks]: {
        ...staticSections?.banks,
        showAlerts: true
      },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: false
  },
  [FlowApplicationDraft.UPDATE_APPLICATION_TO_BENEFICIARY_DRAFT_RETURN]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.ReSendToBeneficiary,
      FormFlowAction.TrackChanges
    ],
    fields: {
      [beneficiary.x500]: { readOnly: true },
      [issuingBank.x500]: { readOnly: true }
    },
    sections: {
      ...staticSections,
      [Sections.corporates]: {
        ...staticSections?.corporates,
        showAlerts: true
      },
      [Sections.banks]: {
        ...staticSections?.banks,
        showAlerts: true
      },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: false
  },
  [FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_APPLICANT_EDIT]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.ReSendToBeneficiary,
      FormFlowAction.TrackChanges
    ],
    fields: {
      [beneficiary.x500]: { readOnly: true },
      [issuingBank.x500]: { readOnly: true }
    },
    sections: {
      ...staticSections,
      [Sections.corporates]: {
        ...staticSections?.corporates,
        showAlerts: true
      },
      [Sections.banks]: {
        ...staticSections?.banks,
        showAlerts: true
      },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: false
  },
  [FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK_EDIT]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.ReSubmitToIssuingBank,
      FormFlowAction.TrackChanges
    ],
    fields: {
      [beneficiary.x500]: { readOnly: true },
      [issuingBank.x500]: { readOnly: true }
    },
    sections: {
      ...staticSections,
      [Sections.corporates]: {
        ...staticSections?.corporates,
        showAlerts: true
      },
      [Sections.banks]: {
        ...staticSections?.banks,
        showAlerts: true
      },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: false
  },
  [FlowApplicationDraft.BENEFICIARY_RESPOND]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.ApplicationDraftReturn,
      FormFlowAction.ApplicationDraftEdit,
      FormFlowAction.ApplicationDraftEndorse
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true,
    trackChangeEligibleParties: [UserParty.beneficiary]
  },
  [FlowApplicationDraft.UPDATE_APPLICATION_REJECT_BY_BENEFICIARY]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.ApplicationDraftReturn
    ],
    sections: {
      ...staticSections,
      [Sections.reasonReturn]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_BENEFICIARY]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.ApplicationDraftEdit,
      FormFlowAction.TrackChanges
    ],
    fields: {
      [beneficiary.x500]: { readOnly: true },
      [issuingBank.x500]: { readOnly: true },
      [Banks.waiver]: { readOnly: true }
    },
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
  [FlowApplicationDraft.UPDATE_APPLICATION_ENDORSE_BY_BENEFICIARY]: {
    sections: staticSections,
    readOnly: true
  },
  [FlowApplicationDraft.ISSUE_APPLICATION]: {
    actions: [
      FormFlowAction.ApplicationReturn,
      FormFlowAction.ApplicationIssue
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowApplicationDraft.ISSUE_APPLICATION_EDIT]: {
    actions: [
      FormFlowAction.ApplicationReturn,
      FormFlowAction.FlowActions,
      FormFlowAction.ApplicationIssue
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowApplicationDraft.ISSUING_BANK_ISSUE]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.ApplicationIssue],
    sections: {
      ...staticSections,
      [Sections.issuerDetails]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true,
    trackChangeEligibleParties: []
  },
  [FlowApplicationDraft.ISSUING_BANK_MARK_AS_ISSUED]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.ApplicationIssue],
    sections: {
      ...staticSections,
      [Sections.bankDetailsAndMarkAsIsserDetails]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true,
    trackChangeEligibleParties: []
  },
  [FlowApplicationDraft.ISSUING_BANK_ISSUE_EDIT]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.ApplicationIssue,
      FormFlowAction.TrackChanges
    ],
    fields: {
      [beneficiary.x500]: { readOnly: true },
      [issuingBank.x500]: { readOnly: true },
      [Banks.waiver]: { readOnly: true }
    },
    sections: {
      ...staticSections,
      [Sections.banks]: { showAlerts: true },
      [Sections.issuerDetails]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: false,
    diffBaseline: FormValueDefaultBaseline.Current
  },
  [FlowApplicationDraft.BANK_REJECT_ISSUING_BANK]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.ApplicationReturn],
    sections: {
      ...staticSections,
      [Sections.reasonReturn]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true,
    trackChangeEligibleParties: []
  },
  [FlowApplicationDraft.BANK_REJECT_ISSUING_BANK_EDIT]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.ApplicationReturn,
      FormFlowAction.TrackChanges
    ],
    fields: {
      [beneficiary.x500]: { readOnly: true },
      [issuingBank.x500]: { readOnly: true },
      [Banks.waiver]: { readOnly: true }
    },
    sections: {
      ...staticSections,
      [Sections.banks]: { showAlerts: true },
      [Sections.reasonReturn]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: false,
    diffBaseline: FormValueDefaultBaseline.Current
  },
  [FlowApplicationDraft.CONFIRMING_BANK_RESPOND]: {
    actions: [FormFlowAction.ApplicationReject, FormFlowAction.FlowActions],
    sections: {
      ...staticSections,
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowApplicationDraft.BANK_REJECT_CONFIRMING_BANK]: {
    sections: {
      ...staticSections,
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowApplicationDraft.CONFIRMING_BANK_ADVISE_WITH_CONFIRMATION]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.ApplicationAdvise],
    sections: {
      ...staticSections,
      [Sections.confirmerDetails]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowApplicationDraft.CONFIRMING_BANK_ADVISE_WITHOUT_CONFIRMATION]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.ApplicationAdvise],
    sections: {
      ...staticSections,
      [Sections.confirmerDetails]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowApplicationDraft.AVAILABLE_WITH_BANK_RESPOND]: {
    actions: [FormFlowAction.ApplicationReject, FormFlowAction.FlowActions],
    sections: {
      ...staticSections,
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowApplicationDraft.BANK_REJECT_AVAILABLE_WITH_BANK]: {
    sections: {
      ...staticSections,
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowApplicationDraft.AVAILABLE_WITH_BANK_ADVISE]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.ApplicationAdvise],
    sections: {
      ...staticSections,
      [Sections.nominaterDetails]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowApplicationDraft.ADVISING_BANK_RESPOND]: {
    actions: [FormFlowAction.ApplicationReject, FormFlowAction.FlowActions],
    sections: {
      ...staticSections,
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowApplicationDraft.BANK_REJECT_ADVISING_BANK]: {
    sections: {
      ...staticSections,
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowApplicationDraft.ADVISING_BANK_ADVISE]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.ApplicationAdvise],
    sections: {
      ...staticSections,
      [Sections.adviserDetails]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  }
};

export const editableFlows: string[] = [
  FlowApplicationDraft.SEND_APPLICATION_TO_BENEFICIARY,
  FlowApplicationDraft.SUBMIT_APPLICATION_TO_ISSUING_BANK,
  FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_APPLICANT_EDIT,
  FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK_EDIT,
  FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK_DRAFT_RETURN,
  FlowApplicationDraft.UPDATE_APPLICATION_TO_BENEFICIARY_DRAFT_RETURN,
  FlowApplicationDraft.UPDATE_APPLICATION_REJECT_BY_BENEFICIARY,
  FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_BENEFICIARY,
  FlowApplicationDraft.ISSUING_BANK_ISSUE,
  FlowApplicationDraft.ISSUING_BANK_MARK_AS_ISSUED,
  FlowApplicationDraft.ISSUING_BANK_ISSUE_EDIT,
  FlowApplicationDraft.BANK_REJECT_ISSUING_BANK,
  FlowApplicationDraft.BANK_REJECT_ISSUING_BANK_EDIT,
  FlowApplicationDraft.CONFIRMING_BANK_ADVISE_WITH_CONFIRMATION,
  FlowApplicationDraft.CONFIRMING_BANK_ADVISE_WITHOUT_CONFIRMATION,
  FlowApplicationDraft.AVAILABLE_WITH_BANK_ADVISE,
  FlowApplicationDraft.ADVISING_BANK_ADVISE
];

export const codexFormFlow: Record<string, FlowApplicationDraftType> = {
  'A.....': FlowApplicationDraft.BENEFICIARY_RESPOND,
  'A.R...': FlowApplicationDraft.BENEFICIARY_RESPOND,
  'AR....': FlowApplicationDraft.APPLICANT_RESPOND_FROM_BENEFICIARY,
  '.R....': FlowApplicationDraft.APPLICANT_RESPOND_FROM_BENEFICIARY,
  '.A....': FlowApplicationDraft.APPLICANT_RESPOND_FROM_BENEFICIARY,
  '.E....': FlowApplicationDraft.APPLICANT_RESPOND_FROM_BENEFICIARY,
  'AAR...': FlowApplicationDraft.APPLICANT_RESPOND_FROM_ISSUING_BANK,
  '.AR...': FlowApplicationDraft.APPLICANT_RESPOND_FROM_ISSUING_BANK,
  '.RR...': FlowApplicationDraft.APPLICANT_RESPOND_FROM_ISSUING_BANK,
  '.ER...': FlowApplicationDraft.APPLICANT_RESPOND_FROM_ISSUING_BANK,
  'AA....': FlowApplicationDraft.ISSUE_APPLICATION,
  'AA,...': FlowApplicationDraft.ISSUE_APPLICATION_EDIT,
  'AAA...': FlowApplicationDraft.CONFIRMING_BANK_RESPOND,
  'AAA-..': FlowApplicationDraft.AVAILABLE_WITH_BANK_RESPOND,
  'AAAA..': FlowApplicationDraft.AVAILABLE_WITH_BANK_RESPOND,
  'AAAR..': FlowApplicationDraft.AVAILABLE_WITH_BANK_RESPOND,
  'AAAA.A': FlowApplicationDraft.AVAILABLE_WITH_BANK_RESPOND,
  'AAAR.R': FlowApplicationDraft.AVAILABLE_WITH_BANK_RESPOND,
  'AAA--.': FlowApplicationDraft.ADVISING_BANK_RESPOND,
  'AAA-A.': FlowApplicationDraft.ADVISING_BANK_RESPOND,
  'AAA-R.': FlowApplicationDraft.ADVISING_BANK_RESPOND,
  'AAAA-.': FlowApplicationDraft.ADVISING_BANK_RESPOND,
  'AAAAA.': FlowApplicationDraft.ADVISING_BANK_RESPOND,
  'AAAAR.': FlowApplicationDraft.ADVISING_BANK_RESPOND,
  'AAAR-.': FlowApplicationDraft.ADVISING_BANK_RESPOND,
  'AAARA.': FlowApplicationDraft.ADVISING_BANK_RESPOND,
  'AAARR.': FlowApplicationDraft.ADVISING_BANK_RESPOND
};

export const flowReceiveParty: Record<string, UserPartyType | UserPartyType[]> =
  {
    [FlowApplicationDraft.SEND_APPLICATION_TO_BENEFICIARY]:
      UserParty.beneficiary,
    [FlowApplicationDraft.SUBMIT_APPLICATION_TO_ISSUING_BANK]:
      UserParty.issuingBank,
    [FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK]:
      UserParty.issuingBank,
    [FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK_EDIT]:
      UserParty.issuingBank,
    [FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK_DRAFT_RETURN]:
      UserParty.issuingBank,
    [FlowApplicationDraft.UPDATE_APPLICATION_TO_BENEFICIARY_DRAFT_RETURN]:
      UserParty.beneficiary,
    [FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_APPLICANT]:
      UserParty.beneficiary,
    [FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_APPLICANT_EDIT]:
      UserParty.beneficiary,
    [FlowApplicationDraft.UPDATE_APPLICATION_ENDORSE_BY_BENEFICIARY]:
      UserParty.applicant,
    [FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_BENEFICIARY]:
      UserParty.applicant,
    [FlowApplicationDraft.UPDATE_APPLICATION_REJECT_BY_BENEFICIARY]:
      UserParty.applicant,
    [FlowApplicationDraft.BANK_REJECT_ISSUING_BANK]: UserParty.applicant,
    [FlowApplicationDraft.BANK_REJECT_ISSUING_BANK_EDIT]: UserParty.applicant,
    [FlowApplicationDraft.ISSUING_BANK_ISSUE]: [
      UserParty.confirmingBank,
      UserParty.availableWithBank,
      UserParty.advisingBank
    ],
    [FlowApplicationDraft.ISSUING_BANK_MARK_AS_ISSUED]: [],
    [FlowApplicationDraft.ISSUING_BANK_ISSUE_EDIT]: [
      UserParty.confirmingBank,
      UserParty.availableWithBank,
      UserParty.advisingBank
    ],
    [FlowApplicationDraft.CONFIRMING_BANK_RESPOND]: [
      UserParty.availableWithBank,
      UserParty.advisingBank
    ],
    [FlowApplicationDraft.BANK_REJECT_CONFIRMING_BANK]: [
      UserParty.availableWithBank,
      UserParty.advisingBank
    ],
    [FlowApplicationDraft.CONFIRMING_BANK_ADVISE_WITH_CONFIRMATION]: [
      UserParty.availableWithBank,
      UserParty.advisingBank
    ],
    [FlowApplicationDraft.CONFIRMING_BANK_ADVISE_WITHOUT_CONFIRMATION]: [
      UserParty.availableWithBank,
      UserParty.advisingBank
    ],
    [FlowApplicationDraft.AVAILABLE_WITH_BANK_RESPOND]: [
      UserParty.advisingBank
    ],
    [FlowApplicationDraft.BANK_REJECT_AVAILABLE_WITH_BANK]: [
      UserParty.advisingBank
    ],
    [FlowApplicationDraft.AVAILABLE_WITH_BANK_ADVISE]: [UserParty.advisingBank]
  };
