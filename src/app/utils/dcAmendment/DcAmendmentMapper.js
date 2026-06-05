import { DC_AMENDMENT_DRAFT_FLOW } from '../../constant/DCAmendment';
import { LcPipe } from '../../pipes';

/**
 * FORM DATA -> PAYLOAD
 */

export const mapStateToAmendmentProposalPayload = files => state => {
  const form = state.form.current;
  const props = LcPipe.fromForm(form);
  props.attachments = files;
  return {
    props
  };
};

export const mapStateToIssuingBankEndorsementPayload = reduxState => {
  const payload = {
    timezoneId: new Date().toString().match(/([-+][0-9]+)\s/)[1]
  };
  const { form } = reduxState;
  const { current, previous } = form ?? {};
  if (
    current?.instructionsToPayingBank &&
    current.instructionsToPayingBank !== previous?.instructionsToPayingBank
  ) {
    payload.instructionsToPayingBank = current.instructionsToPayingBank;
  }
  return payload;
};

export const mapStateToConfirmingBankEndorsementPayload =
  (withConfirmation, isNewBank) => state => {
    const form = state.form.current;
    return {
      withConfirmation,
      lcReference: isNewBank ? form.confirmedLCRef?.trim() : undefined
    };
  };

export const mapStateToAvailableWithBankEndorsementPayload =
  isNewBank => state => {
    const form = state.form.current;
    return {
      lcReference: isNewBank ? form.availableWithLCRef?.trim() : undefined
    };
  };

export const mapStateToAdvisingBankEndorsementPayload = isNewBank => state => {
  const form = state.form.current;
  return {
    lcReference: isNewBank ? form.advisedLCRef?.trim() : undefined
  };
};

/**
 * DRAFT -> FORM DATA
 */

export const mergeLocAmendDraftIntoLcForm = (formDataSource, draftObj) => {
  const { draftFlow, args, status: draftStatus } = draftObj;
  if (!draftStatus) {
    return formDataSource;
  }

  switch (draftFlow) {
    case DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_APPLICANT:
    case DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_BENEFICIARY:
    case DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_ISSUING_BANK:
    case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY:
    case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK:
    case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_EDIT:
      return mergeAmendmentProposalPayloadIntoForm(formDataSource, args);
    case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK:
    case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK:
      return mergeConfirmingBankEndorsementPayloadIntoForm(
        formDataSource,
        args
      );
    case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK:
      return mergeAvailableWithBankEndorsementPayloadIntoForm(
        formDataSource,
        args
      );
    case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_ADVISING_BANK:
      return mergeAdvisingBankEndorsementPayloadIntoForm(formDataSource, args);
    case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_SUBMIT_AMENDMENT:
    case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_ISSUING_BANK:
    case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_REJECT_AMENDMENT_REJECT:
    case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_REJECT_AMENDMENT_DISCARD:
    case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_ACCEPT:
    case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_REJECT:
    case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_DISCARD:
    case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_ACCEPT_LOC_AMENDMENT:
    case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_REJECT_LOC_AMENDMENT:
    case DC_AMENDMENT_DRAFT_FLOW.ISSUER_ENDORSEMENT_RETURN:
    case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_PREV_CONFIRMING_BANK:
    case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_CONFIRMING_BANK:
    case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_CONFIRMING_BANK:
    case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_AVAILABLE_WITH_BANK:
    case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_ADVISING_BANK:
    case DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_PREV_CONFIRMING_BANK:
    case DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_CONFIRMING_BANK:
    case DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_AVAILABLE_WITH_BANK:
    case DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT_ADVISING_BANK:
    case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE:
    case DC_AMENDMENT_DRAFT_FLOW.BANK_REJECT:
      return formDataSource;
    default:
      return null;
  }
};

const mergeAmendmentProposalPayloadIntoForm = (formDataSource, args) => {
  return LcPipe.toForm(args.props);
};

const mergeConfirmingBankEndorsementPayloadIntoForm = (
  formDataSource,
  args
) => {
  const { lcReference } = args;
  if (lcReference) {
    formDataSource.confirmedLCRef = lcReference.trim();
  }

  return formDataSource;
};

const mergeAvailableWithBankEndorsementPayloadIntoForm = (
  formDataSource,
  args
) => {
  const { lcReference } = args;
  if (lcReference) {
    formDataSource.availableWithLCRef = lcReference.trim();
  }

  return formDataSource;
};

const mergeAdvisingBankEndorsementPayloadIntoForm = (formDataSource, args) => {
  const { lcReference } = args;
  if (lcReference) {
    formDataSource.advisedLCRef = lcReference.trim();
  }

  return formDataSource;
};
