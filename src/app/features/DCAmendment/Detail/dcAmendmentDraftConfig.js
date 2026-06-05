import { get } from 'lodash';

import {
  AMENDMENT_STATUS,
  DC_AMENDMENT_DRAFT_FLOW
} from '../../../constant/DCAmendment';
import { uploadAttachments } from '../../../services/files.service';
import {
  mapStateToAdvisingBankEndorsementPayload,
  mapStateToAmendmentProposalPayload,
  mapStateToAvailableWithBankEndorsementPayload,
  mapStateToConfirmingBankEndorsementPayload,
  mapStateToIssuingBankEndorsementPayload
} from '../../../utils/dcAmendment/DcAmendmentMapper';

const buildAmendmentProposalPayload = async state => {
  const files = await uploadAttachments(
    get(state.form.current, 'attachments', [])
  );
  return mapStateToAmendmentProposalPayload(files)(state);
};

export const dcAmendmentDraftConfig = {
  /**
   * Negotiation
   */
  [DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_APPLICANT]: {
    useFormStatus: AMENDMENT_STATUS.EDIT_BENEFICIARY.formName,
    argsBuilder: buildAmendmentProposalPayload
  },
  [DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_BENEFICIARY]: {
    useFormStatus: AMENDMENT_STATUS.EDIT_APPLICANT.formName,
    argsBuilder: buildAmendmentProposalPayload
  },
  [DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_ISSUING_BANK]: {
    useFormStatus: AMENDMENT_STATUS.EDIT_APPLICANT.formName,
    argsBuilder: buildAmendmentProposalPayload
  },
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY]: {
    useFormStatus: AMENDMENT_STATUS.EDIT_APPLICANT.formName,
    argsBuilder: buildAmendmentProposalPayload
  },
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK]: {
    useFormStatus: AMENDMENT_STATUS.EDIT_APPLICANT.formName,
    argsBuilder: buildAmendmentProposalPayload
  },
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_SUBMIT_AMENDMENT]: {
    useFormStatus: AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName,
    argsBuilder: buildAmendmentProposalPayload
  },
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_REJECT_AMENDMENT_REJECT]: {
    useFormStatus: AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName,
    argsBuilder: () => ({})
  },
  [DC_AMENDMENT_DRAFT_FLOW.APPLICANT_REJECT_AMENDMENT_DISCARD]: {
    useFormStatus: AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName,
    argsBuilder: () => ({})
  },
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_ACCEPT]: {
    useFormStatus: AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY.formName,
    argsBuilder: () => ({})
  },
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_REJECT]: {
    useFormStatus: AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY.formName,
    argsBuilder: () => ({})
  },
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_DISCARD]: {
    useFormStatus: AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY.formName,
    argsBuilder: () => ({})
  },
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_EDIT]: {
    useFormStatus: AMENDMENT_STATUS.EDIT_BENEFICIARY.formName,
    argsBuilder: buildAmendmentProposalPayload
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_ISSUING_BANK]: {
    useFormStatus: AMENDMENT_STATUS.ENDORSEMENT_ISSUING_BANK.formName,
    argsBuilder: mapStateToIssuingBankEndorsementPayload
  },
  [DC_AMENDMENT_DRAFT_FLOW.ISSUER_ENDORSEMENT_RETURN]: {
    useFormStatus: AMENDMENT_STATUS.ENDORSEMENT_ISSUING_BANK.formName,
    argsBuilder: () => ({})
  },

  /**
   * Endorsement
   */
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_PREV_CONFIRMING_BANK]: {
    useFormStatus: AMENDMENT_STATUS.ENDORSEMENT_PREV_CONFIRMING_BANK.formName,
    argsBuilder: () => ({})
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_PREV_CONFIRMING_BANK]: {
    useFormStatus: AMENDMENT_STATUS.ENDORSEMENT_PREV_CONFIRMING_BANK.formName,
    argsBuilder: () => ({})
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_CONFIRMING_BANK]: {
    useFormStatus: AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK.formName,
    argsBuilder: mapStateToConfirmingBankEndorsementPayload(true, false)
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_CONFIRMING_BANK]: {
    useFormStatus: AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK.formName,
    argsBuilder: mapStateToConfirmingBankEndorsementPayload(false, false)
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK]: {
    useFormStatus:
      AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK_WITH_CONFIRMATION_INPUT
        .formName,
    argsBuilder: mapStateToConfirmingBankEndorsementPayload(true, true)
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK]:
    {
      useFormStatus:
        AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK_WITHOUT_CONFIRMATION_INPUT
          .formName,
      argsBuilder: mapStateToConfirmingBankEndorsementPayload(false, true)
    },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_CONFIRMING_BANK]: {
    useFormStatus: AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK.formName,
    argsBuilder: () => ({})
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_AVAILABLE_WITH_BANK]: {
    useFormStatus: AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK.formName,
    argsBuilder: mapStateToAvailableWithBankEndorsementPayload(false)
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK]: {
    useFormStatus:
      AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK_INPUT.formName,
    argsBuilder: mapStateToAvailableWithBankEndorsementPayload(true)
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_AVAILABLE_WITH_BANK]: {
    useFormStatus: AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK.formName,
    argsBuilder: () => ({})
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_ADVISING_BANK]: {
    useFormStatus: AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK.formName,
    argsBuilder: mapStateToAdvisingBankEndorsementPayload(false)
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_ADVISING_BANK]: {
    useFormStatus: AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK_INPUT.formName,
    argsBuilder: mapStateToAdvisingBankEndorsementPayload(true)
  },
  [DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_ADVISING_BANK]: {
    useFormStatus: AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK.formName,
    argsBuilder: () => ({})
  },

  /**
   * Conclusion
   */
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_ACCEPT_LOC_AMENDMENT]: {
    useFormStatus: AMENDMENT_STATUS.CONCLUSION.formName,
    argsBuilder: () => ({})
  },
  [DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_REJECT_LOC_AMENDMENT]: {
    useFormStatus: AMENDMENT_STATUS.CONCLUSION.formName,
    argsBuilder: () => ({})
  }
};
