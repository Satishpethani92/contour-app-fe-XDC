import {
  FlowAmendment,
  FlowAmendmentType,
  UserParty,
  UserPartyType
} from 'src/types';
import {
  Banks,
  FormFlowMetadata,
  getAlPartyFieldsKey,
  KeyTerms,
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
  [FlowAmendment.PROPOSE_AMENDMENT_TO_BENEFICIARY]: {
    fields: {
      ...staticFields,
      [Banks.issuedLCAttachments]: { hidden: true },
      [Banks.issuedAttachmentDetails]: { hidden: true }
    },
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: false
  },
  [FlowAmendment.PROPOSE_AMENDMENT_TO_ISSUING_BANK]: {
    fields: {
      ...staticFields,
      [Banks.issuedLCAttachments]: { hidden: true },
      [Banks.issuedAttachmentDetails]: { hidden: true }
    },
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: false
  },
  [FlowAmendment.PROPOSE_AMENDMENT_TO_APPLICANT]: {
    fields: {
      ...staticFields,
      [Banks.issuedLCAttachments]: { hidden: true },
      [Banks.issuedAttachmentDetails]: { hidden: true }
    },
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: false
  },
  [FlowAmendment.APPLICANT_NEGOTIATION_BY_APPLICANT]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentDraftDiscard,
      FormFlowAction.FlowActions,
      FormFlowAction.SubmitToIssuingBank
    ],
    fields: {
      [Banks.issuedLCAttachments]: { hidden: true },
      [Banks.issuedAttachmentDetails]: { hidden: true }
    },
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true,
    trackChangeEligibleParties: [UserParty.applicant, UserParty.beneficiary]
  },
  [FlowAmendment.APPLICANT_NEGOTIATION_BY_BENEFICIARY]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentDraftReturn,
      FormFlowAction.FlowActions,
      FormFlowAction.SubmitToIssuingBank
    ],
    fields: {
      [Banks.issuedLCAttachments]: { hidden: true },
      [Banks.issuedAttachmentDetails]: { hidden: true }
    },
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.APPLICANT_RESPOND_BY_APPLICANT]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentDraftDiscard,
      FormFlowAction.FlowActions,
      FormFlowAction.SendToBeneficiary
    ],
    fields: {
      [Banks.issuedLCAttachments]: { hidden: true },
      [Banks.issuedAttachmentDetails]: { hidden: true }
    },
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.APPLICANT_RESPOND_BY_BENEFICIARY]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentDraftReturn,
      FormFlowAction.FlowActions,
      FormFlowAction.SendToBeneficiary
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.APPLICANT_SUBMIT_AMENDMENT]: {
    sections: staticSections,
    readOnly: true
  },
  [FlowAmendment.APPLICANT_REJECT_AMENDMENT_REJECT]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.AmendmentDraftReturn],
    sections: {
      ...staticSections,
      [Sections.reasonReturn]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    fields: {
      [Banks.issuedLCAttachments]: { hidden: true },
      [Banks.issuedAttachmentDetails]: { hidden: true }
    },
    readOnly: true
  },
  [FlowAmendment.APPLICANT_REJECT_AMENDMENT_DISCARD]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.AmendmentDraftDiscard],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.SendToBeneficiary,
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
  [FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.ViewPreview,
      FormFlowAction.SubmitToIssuingBank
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
  [FlowAmendment.BENEFICIARY_NEGOTIATION_BY_BENEFICIARY]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentDraftDiscard,
      FormFlowAction.AmendmentDraftEdit,
      FormFlowAction.AmendmentDraftEndorse
    ],
    fields: {
      [Banks.issuedLCAttachments]: { hidden: true },
      [Banks.issuedAttachmentDetails]: { hidden: true }
    },
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true,
    trackChangeEligibleParties: [UserParty.applicant, UserParty.beneficiary]
  },
  [FlowAmendment.BENEFICIARY_NEGOTIATION_BY_APPLICANT]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentDraftReturn,
      FormFlowAction.AmendmentDraftEdit,
      FormFlowAction.AmendmentDraftEndorse
    ],
    fields: {
      [Banks.issuedLCAttachments]: { hidden: true },
      [Banks.issuedAttachmentDetails]: { hidden: true }
    },
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true,
    trackChangeEligibleParties: [UserParty.applicant, UserParty.beneficiary]
  },
  [FlowAmendment.BENEFICIARY_NEGOTIATION_ACCEPT]: {
    sections: staticSections,
    readOnly: true,
    fields: {
      [Banks.issuedLCAttachments]: { hidden: true },
      [Banks.issuedAttachmentDetails]: { hidden: true }
    }
  },
  [FlowAmendment.BENEFICIARY_NEGOTIATION_REJECT]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.AmendmentDraftReturn],
    sections: {
      ...staticSections,
      [Sections.reasonReturn]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    fields: {
      [Banks.issuedLCAttachments]: { hidden: true },
      [Banks.issuedAttachmentDetails]: { hidden: true }
    },
    readOnly: true
  },
  [FlowAmendment.BENEFICIARY_NEGOTIATION_DISCARD]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.AmendmentDraftDiscard],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.BENEFICIARY_NEGOTIATION_EDIT]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.AmendmentDraftEdit,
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
  [FlowAmendment.ISSUER_RESPOND]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentReturn,
      FormFlowAction.AmendmentIssue
    ],
    fields: {
      [Banks.issuedLCAttachments]: { hidden: true },
      [Banks.issuedAttachmentDetails]: { hidden: true }
    },
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.BANK_ADVISE_ISSUING_BANK]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.AmendmentIssue,
      FormFlowAction.TrackChanges
    ],
    sections: {
      ...staticSections,
      [Sections.issuerDetails]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },

  [FlowAmendment.MARK_AMENDMENT_ISSUED]: {
    actions: [
      FormFlowAction.ViewPreview,
      FormFlowAction.AmendmentIssue,
      FormFlowAction.TrackChanges
    ],
    sections: {
      ...staticSections,
      [Sections.amendmentMarkAsIssuerDetails]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },

  [FlowAmendment.ISSUER_ENDORSEMENT_RETURN]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.AmendmentReturn],
    sections: {
      ...staticSections,
      [Sections.reasonReturn]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowAmendment.CONFIRMING_BANK_RESPOND_AM]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentReject,
      FormFlowAction.AmendmentAdviseConfirmation
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.BANK_ADVISE_WITH_CONFIRMATION_CONFIRMING_BANK]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentReject,
      FormFlowAction.AmendmentAdviseConfirmation
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.BANK_ADVISE_WITHOUT_CONFIRMATION_CONFIRMING_BANK]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentReject,
      FormFlowAction.AmendmentAdviseConfirmation
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.NEW_CONFIRMING_BANK_RESPOND_AM]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentReject,
      FormFlowAction.FlowActions
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.AmendmentAdvise],
    sections: {
      ...staticSections,
      [Sections.confirmerDetails]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowAmendment.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.AmendmentAdvise],
    sections: {
      ...staticSections,
      [Sections.confirmerDetails]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowAmendment.BANK_REJECT_CONFIRMING_BANK_AM]: {
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.PREV_CONFIRMING_BANK_RESPOND_AM]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentReject,
      FormFlowAction.AmendmentAdvise
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.BANK_ADVISE_PREV_CONFIRMING_BANK]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentReject,
      FormFlowAction.AmendmentAdvise
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.BANK_REJECT_PREV_CONFIRMING_BANK]: {
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.AVAILABLE_WITH_BANK_RESPOND_AM]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentReject,
      FormFlowAction.AmendmentAdvise
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.BANK_ADVISE_AVAILABLE_WITH_BANK]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentReject,
      FormFlowAction.AmendmentAdvise
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.NEW_AVAILABLE_WITH_BANK_RESPOND_AM]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentReject,
      FormFlowAction.FlowActions
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.AmendmentAdvise],
    sections: {
      ...staticSections,
      [Sections.nominaterDetails]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowAmendment.BANK_REJECT_AVAILABLE_WITH_BANK_AM]: {
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.ADVISING_BANK_RESPOND_AM]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentReject,
      FormFlowAction.AmendmentAdvise
    ],
    sections: {
      ...staticSections,
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowAmendment.BANK_ADVISE_ADVISING_BANK]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentReject,
      FormFlowAction.AmendmentAdvise
    ],
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.NEW_ADVISING_BANK_RESPOND_AM]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.AmendmentReject,
      FormFlowAction.FlowActions
    ],
    sections: {
      ...staticSections,
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowAmendment.BANK_ADVISE_NEW_ADVISING_BANK]: {
    actions: [FormFlowAction.ViewPreview, FormFlowAction.AmendmentAdvise],
    sections: {
      ...staticSections,
      [Sections.adviserDetails]: { readOnly: false },
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowAmendment.BANK_REJECT_ADVISING_BANK_AM]: {
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.BENEFICIARY_CONCLUSION]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.ConclusionReject,
      FormFlowAction.ConclusionAccept
    ],
    sections: {
      ...staticSections,
      [Sections.comments]: { readOnly: false }
    },
    readOnly: true
  },
  [FlowAmendment.BENEFICIARY_ACCEPT_LOC_AMENDMENT]: {
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  },
  [FlowAmendment.BENEFICIARY_REJECT_LOC_AMENDMENT]: {
    sections: { ...staticSections, [Sections.comments]: { readOnly: false } },
    readOnly: true
  }
};

export const codexFormFlow: Record<string, FlowAmendmentType> = {
  '*A.....': FlowAmendment.APPLICANT_NEGOTIATION_BY_APPLICANT,
  '*E.....': FlowAmendment.APPLICANT_NEGOTIATION_BY_APPLICANT,
  '*R.....': FlowAmendment.APPLICANT_NEGOTIATION_BY_APPLICANT,
  '*C.....': FlowAmendment.APPLICANT_NEGOTIATION_BY_APPLICANT,
  '*.R....': FlowAmendment.APPLICANT_RESPOND_BY_APPLICANT,
  '^A.....': FlowAmendment.APPLICANT_NEGOTIATION_BY_BENEFICIARY,
  '^E.....': FlowAmendment.APPLICANT_NEGOTIATION_BY_BENEFICIARY,
  '^R.....': FlowAmendment.APPLICANT_NEGOTIATION_BY_BENEFICIARY,
  '^C.....': FlowAmendment.APPLICANT_NEGOTIATION_BY_BENEFICIARY,
  '^.R....': FlowAmendment.APPLICANT_RESPOND_BY_BENEFICIARY,
  'C*.....': FlowAmendment.BENEFICIARY_NEGOTIATION_BY_BENEFICIARY,
  'E*.....': FlowAmendment.BENEFICIARY_NEGOTIATION_BY_BENEFICIARY,
  'R*.....': FlowAmendment.BENEFICIARY_NEGOTIATION_BY_BENEFICIARY,
  'E*R....': FlowAmendment.BENEFICIARY_NEGOTIATION_BY_BENEFICIARY,
  'R*R....': FlowAmendment.BENEFICIARY_NEGOTIATION_BY_BENEFICIARY,
  'C^.....': FlowAmendment.BENEFICIARY_NEGOTIATION_BY_APPLICANT,
  'E^.....': FlowAmendment.BENEFICIARY_NEGOTIATION_BY_APPLICANT,
  'E^R....': FlowAmendment.BENEFICIARY_NEGOTIATION_BY_APPLICANT,
  'R^.....': FlowAmendment.BENEFICIARY_NEGOTIATION_BY_APPLICANT,
  'C.*....': FlowAmendment.ISSUER_RESPOND,
  'A.*....': FlowAmendment.ISSUER_RESPOND,
  'E.*....': FlowAmendment.ISSUER_RESPOND,
  '..A*...': FlowAmendment.CONFIRMING_BANK_RESPOND_AM,
  '..A^...': FlowAmendment.NEW_CONFIRMING_BANK_RESPOND_AM,
  '..A.*..': FlowAmendment.PREV_CONFIRMING_BANK_RESPOND_AM,
  '..A..*.': FlowAmendment.AVAILABLE_WITH_BANK_RESPOND_AM,
  '..A..^.': FlowAmendment.NEW_AVAILABLE_WITH_BANK_RESPOND_AM,
  '..A...*': FlowAmendment.ADVISING_BANK_RESPOND_AM,
  '..A...^': FlowAmendment.NEW_ADVISING_BANK_RESPOND_AM,
  '.*A....': FlowAmendment.BENEFICIARY_CONCLUSION,
  '.^A....': FlowAmendment.BENEFICIARY_CONCLUSION,
  '.*....A': FlowAmendment.BENEFICIARY_CONCLUSION,
  '.^....A': FlowAmendment.BENEFICIARY_CONCLUSION,
  '.*....R': FlowAmendment.BENEFICIARY_CONCLUSION,
  '.^....R': FlowAmendment.BENEFICIARY_CONCLUSION
};

export const flowReceiveParty: Record<string, UserPartyType | UserPartyType[]> =
  {
    [FlowAmendment.PROPOSE_AMENDMENT_TO_BENEFICIARY]: UserParty.beneficiary,
    [FlowAmendment.PROPOSE_AMENDMENT_TO_ISSUING_BANK]: UserParty.issuingBank,
    [FlowAmendment.PROPOSE_AMENDMENT_TO_APPLICANT]: UserParty.applicant,
    [FlowAmendment.APPLICANT_SUBMIT_AMENDMENT]: UserParty.issuingBank,
    [FlowAmendment.APPLICANT_REJECT_AMENDMENT_REJECT]: UserParty.beneficiary,
    [FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY]:
      UserParty.beneficiary,
    [FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK]:
      UserParty.issuingBank,
    [FlowAmendment.BENEFICIARY_NEGOTIATION_ACCEPT]: UserParty.applicant,
    [FlowAmendment.BENEFICIARY_NEGOTIATION_REJECT]: UserParty.applicant,
    [FlowAmendment.BENEFICIARY_NEGOTIATION_EDIT]: UserParty.applicant,
    [FlowAmendment.ISSUER_ENDORSEMENT_RETURN]: UserParty.applicant,
    [FlowAmendment.BANK_ADVISE_ISSUING_BANK]: [
      UserParty.prevConfirmingBank,
      UserParty.confirmingBank,
      UserParty.availableWithBank,
      UserParty.advisingBank
    ],
    [FlowAmendment.BANK_ADVISE_WITH_CONFIRMATION_CONFIRMING_BANK]: [
      UserParty.availableWithBank,
      UserParty.advisingBank
    ],
    [FlowAmendment.BANK_ADVISE_WITHOUT_CONFIRMATION_CONFIRMING_BANK]: [
      UserParty.availableWithBank,
      UserParty.advisingBank
    ],
    [FlowAmendment.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK]: [
      UserParty.prevConfirmingBank,
      UserParty.availableWithBank,
      UserParty.advisingBank
    ],
    [FlowAmendment.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK]: [
      UserParty.prevConfirmingBank,
      UserParty.availableWithBank,
      UserParty.advisingBank
    ],
    [FlowAmendment.BANK_REJECT_PREV_CONFIRMING_BANK]: [
      UserParty.availableWithBank,
      UserParty.advisingBank
    ],
    [FlowAmendment.BANK_ADVISE_PREV_CONFIRMING_BANK]: [
      UserParty.availableWithBank,
      UserParty.advisingBank
    ],
    [FlowAmendment.BANK_ADVISE_AVAILABLE_WITH_BANK]: UserParty.advisingBank,
    [FlowAmendment.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK]: UserParty.advisingBank,
    [FlowAmendment.BANK_REJECT_AVAILABLE_WITH_BANK_AM]: UserParty.advisingBank,
    [FlowAmendment.BANK_ADVISE_ADVISING_BANK]: UserParty.beneficiary,
    [FlowAmendment.BANK_ADVISE_NEW_ADVISING_BANK]: UserParty.beneficiary,
    [FlowAmendment.BANK_REJECT_ADVISING_BANK_AM]: UserParty.beneficiary
  };

export const editableFlows: string[] = [
  FlowAmendment.PROPOSE_AMENDMENT_TO_BENEFICIARY,
  FlowAmendment.PROPOSE_AMENDMENT_TO_ISSUING_BANK,
  FlowAmendment.PROPOSE_AMENDMENT_TO_APPLICANT,
  FlowAmendment.APPLICANT_REJECT_AMENDMENT_REJECT,
  FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY,
  FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK,
  FlowAmendment.BENEFICIARY_NEGOTIATION_REJECT,
  FlowAmendment.BENEFICIARY_NEGOTIATION_EDIT,
  FlowAmendment.BANK_ADVISE_ISSUING_BANK,
  FlowAmendment.MARK_AMENDMENT_ISSUED,
  FlowAmendment.ISSUER_ENDORSEMENT_RETURN
  /*
  @NOTE: Commenting and marking below as non editable flows for amendment as of now.  
  */
  // FlowAmendment.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK,
  // FlowAmendment.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK,
  // FlowAmendment.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK,
  // FlowAmendment.BANK_ADVISE_NEW_ADVISING_BANK
];
