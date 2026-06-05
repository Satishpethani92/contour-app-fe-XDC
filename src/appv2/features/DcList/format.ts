import {
  AMENDMENT_STATUS,
  DC_AMENDMENT_ACCEPTANCE
} from '../../../app/constant/DCAmendment';
import { LC_DESCRIPTIVE_STATUS, LC_STATUS } from '../../constant/DCApplication';
import {
  DP_STATUS,
  DP_STATUS_FOR_MULTIPLE_RECORDS
} from '../../../app/constant/DP';
import { DRAFT_STATUS } from '../../../app/constant/Draft';
import { USER_ROLE } from '../../constant/User';
import { KeyOf, Values } from 'src/types';
import { DpStatus } from './DpStatus';

export const formatAmount = (amount: string) => {
  if (amount) {
    return amount
      .replace(/^(\d+\.?\d{0,2}) ([A-Z]{3})$/, '$2 $1')
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  } else {
    return null;
  }
};

const lcMainStatusToI18nKey = {
  [LC_DESCRIPTIVE_STATUS.DRAFT_IN_PROGRESS]:
    'features.DcList.format.text.draftInProgress',
  [LC_DESCRIPTIVE_STATUS.DRAFT_TEXT]: 'features.DcList.format.text.draftText',
  [LC_DESCRIPTIVE_STATUS.DRAFT_TEXT_REJECTED]:
    'features.DcList.format.text.draftTextReturned',
  [LC_DESCRIPTIVE_STATUS.DRAFT_TEXT_ENDORSED]:
    'features.DcList.format.text.draftTextEndorsed',
  [LC_DESCRIPTIVE_STATUS.DRAFT_TEXT_EDITED]:
    'features.DcList.format.text.draftTextEdited',
  [LC_DESCRIPTIVE_STATUS.APPLICATION_SUBMITTED]:
    'features.DcList.format.text.applicationSubmitted',
  [LC_DESCRIPTIVE_STATUS.APPLICATION_RETURNED]:
    'features.DcList.format.text.applicationReturned',
  [LC_DESCRIPTIVE_STATUS.DISCARDED]: 'features.DcList.format.text.discarded',
  [LC_DESCRIPTIVE_STATUS.ISSUED]: 'features.DcList.format.text.issued',
  [LC_DESCRIPTIVE_STATUS.ISSUED_OFF_CONTOUR]:
    'features.DcList.format.text.issuedOffContour',
  [LC_DESCRIPTIVE_STATUS.ISSUED_AND_ADVISED]:
    'features.DcList.format.text.issuedAndAdvised',
  [LC_DESCRIPTIVE_STATUS.ISSUED_AND_REJECTED]:
    'features.DcList.format.text.issuedAndRejected',
  [LC_DESCRIPTIVE_STATUS.CANCELLED]: 'features.DcList.format.text.cancelled',
  [LC_DESCRIPTIVE_STATUS.TERMINATED]: 'features.DcList.format.text.terminated',
  [LC_DESCRIPTIVE_STATUS.EXPIRED]: 'features.DcList.format.text.expired',
  [LC_DESCRIPTIVE_STATUS.UNAVAILABLE]:
    'features.DcList.format.text.unavailable',
  [LC_DESCRIPTIVE_STATUS.UNKNOWN]: 'features.DcList.format.text.unknown'
};

export const translateLcMainStatus = (
  mainStatus: Values<typeof LC_DESCRIPTIVE_STATUS>
) => {
  return lcMainStatusToI18nKey[mainStatus];
};

const lcSubStatusToI18nKey = {
  [DRAFT_STATUS.EDIT]: 'common.text.makerToReview',
  [DRAFT_STATUS.VERIFY]: 'common.text.nextPartyToReview',
  [DRAFT_STATUS.APPROVE]: 'common.text.nextPartyToReview',

  [LC_STATUS.issuance_inDraft]: 'features.DcList.format.text.draftIssuance',
  [LC_STATUS.issuance_submittedToBeneficiary]:
    'features.DcList.format.text.beneficiaryToReview',
  [LC_STATUS.issuance_submittedToIssuingBank]:
    'features.DcList.format.text.issuingBankToReview',
  [LC_STATUS.issuance_updatedByBeneficiary]:
    'features.DcList.format.text.applicantToReview',
  [LC_STATUS.issuance_rejectedByBeneficiary]:
    'features.DcList.format.text.applicantToReview',
  [LC_STATUS.issuance_endorsedByBeneficiary]:
    'features.DcList.format.text.applicantToReview',
  [LC_STATUS.issuance_rejectedByIssuingBank]:
    'features.DcList.format.text.applicantToReview',

  [LC_STATUS.issuance_submittedToConfirmingBank]:
    'features.DcList.format.text.confirmingBankToReview',
  [LC_STATUS.issuance_submittedToAvailableWithBank]:
    'features.DcList.format.text.nominatedBankToReview',
  [LC_STATUS.issuance_submittedToAdvisingBank]:
    'features.DcList.format.text.advisingBankToReview',

  [LC_STATUS.issuance_pendingCancellation]:
    'features.DcList.format.text.issuingBankToReview',
  // no sub status for cancelled, or expired lc

  [LC_STATUS.issuance_confirmationRequested]:
    'features.DcList.format.text.confirmingBankToReview',

  makerToReview: 'common.text.makerToReview'
};

export const translateLcSubStatus = (
  hasPartyAction?: boolean,
  subStatus?: string,
  draftStatus?: string | false | null
): string | undefined => {
  if (draftStatus) {
    return lcSubStatusToI18nKey[draftStatus];
  } else {
    if (hasPartyAction) {
      return lcSubStatusToI18nKey.makerToReview;
    } else {
      return subStatus ? lcSubStatusToI18nKey[subStatus] : undefined;
    }
  }
};

const dpMainStatusToI18nKey = {
  [DP_STATUS.BENEFICIARY_PRESENT]:
    'features.DcList.format.text.draftInProgress',
  [DP_STATUS.BANK_TO_REVIEW]: 'features.DcList.format.text.bankReview',
  [DP_STATUS.BENEFICIARY_TO_RESUBMIT]: 'features.DcList.format.text.returned',
  [DP_STATUS.ISSUING_BANK_ACCEPTED]: 'features.DcList.format.text.accepted',
  [DP_STATUS.APPLICANT_TO_REVIEW_DISCREPANCIES]:
    'features.DcList.format.text.discrepant',
  [DP_STATUS.APPLICANT_WAIVED_DISCREPANCIES]:
    'features.DcList.format.text.waiverProvided',
  [DP_STATUS.WAIVER_ACCEPTED]: 'features.DcList.format.text.waiverAccepted',
  [DP_STATUS.APPLICANT_REJECTED_DISCREPANCIES]:
    'features.DcList.format.text.discrepantRejected',
  [DP_STATUS.ISSUING_BANK_RELEASED]: 'features.DcList.format.text.accepted',
  [DP_STATUS.ISSUING_BANK_SET_DUEDATE]: 'features.DcList.format.text.accepted',
  [DP_STATUS.ISSUING_BANK_CLOSE]: 'features.DcList.format.text.accepted',
  [DP_STATUS.CANCELLED]: 'features.DcList.format.text.cancelled',
  [DP_STATUS.TERMINATED]: 'features.DcList.format.text.terminated',
  [DP_STATUS.READY_TO_PRESENT]: 'features.DcList.format.text.readyToPresent',
  [DP_STATUS.NO_LONGER_SUPPORTED]:
    'features.DcList.format.text.noLongerSupported',
  [DP_STATUS.NOT_AVAILABLE]: 'features.DcList.format.text.notAvailable',
  [DP_STATUS.PRESENTING_BANK_RETURNED]: 'features.DcList.format.text.returned',
  [DP_STATUS.FAILED]: 'common.text.status.failedSend'
};

export const translateDpMainStatus = (dpStatus: { status: any }) => {
  return dpMainStatusToI18nKey[dpStatus.status];
};

const dpStatusForMultipleRecordsToI18nKey = {
  [DP_STATUS_FOR_MULTIPLE_RECORDS.CANCELLED]:
    'features.DcList.components.DcTableRow.label.cancelled',
  [DP_STATUS_FOR_MULTIPLE_RECORDS.IN_PROGRESS]:
    'features.DcList.components.DcTableRow.label.inProgress',
  [DP_STATUS_FOR_MULTIPLE_RECORDS.ACCEPTED]:
    'features.DcList.format.text.accepted',
  [DP_STATUS_FOR_MULTIPLE_RECORDS.TERMINATED]:
    'features.DcList.format.text.terminated',
  [DP_STATUS_FOR_MULTIPLE_RECORDS.FAILED]: 'common.text.status.failedSend'
};

export const translateDpStatusForMultipleRecordsToI18nKey = (
  dpStatusForMultipleRecords: string | number
) => dpStatusForMultipleRecordsToI18nKey[dpStatusForMultipleRecords];

export const bankToReviewToI18nKey = {
  [USER_ROLE.confirmingBank]:
    'features.DcList.format.text.confirmingBankToReview',
  [USER_ROLE.nominatedBank]:
    'features.DcList.format.text.nominatedBankToReview',
  [USER_ROLE.presentingBank]:
    'features.DcList.format.text.presentingBankToReview',
  [USER_ROLE.issuingBank]: 'features.DcList.format.text.issuingBankToReview'
};

const dpSubStatusToI18nKey = {
  [DRAFT_STATUS.EDIT]: 'common.text.makerToReview',
  [DRAFT_STATUS.VERIFY]: 'common.text.nextPartyToReview',
  [DRAFT_STATUS.APPROVE]: 'common.text.nextPartyToReview',
  [DP_STATUS.BENEFICIARY_TO_RESUBMIT]:
    'features.DcList.format.text.beneficiaryToReview',
  [DP_STATUS.ISSUING_BANK_ACCEPTED]:
    'features.DcList.format.text.issuingBankToReview',
  [DP_STATUS.APPLICANT_TO_REVIEW_DISCREPANCIES]:
    'features.DcList.format.text.applicantToReview',
  [DP_STATUS.APPLICANT_WAIVED_DISCREPANCIES]:
    'features.DcList.format.text.issuingBankToReview',
  [DP_STATUS.APPLICANT_REJECTED_DISCREPANCIES]:
    'features.DcList.format.text.issuingBankToReview',
  [DP_STATUS.ISSUING_BANK_RELEASED]:
    'features.DcList.format.text.issuingBankToReview',
  [DP_STATUS.ISSUING_BANK_SET_DUEDATE]:
    'features.DcList.format.text.issuingBankToReview',
  [DP_STATUS.ISSUING_BANK_CLOSE]: 'features.DcList.format.text.closed',
  [DP_STATUS.CANCELLED]: 'features.DcList.format.text.cancelled',
  [DP_STATUS.TERMINATED]: 'features.DcList.format.text.terminated',

  makerToReview: 'common.text.makerToReview'
};

export const translateDpSubStatus = (dpStatus: DpStatus) => {
  const { hasPartyAction, status, draftStatus, currentHolderRole } = dpStatus;
  if (status === DP_STATUS.TERMINATED || status === DP_STATUS.CANCELLED) {
    return '';
  } else if (draftStatus) {
    return dpSubStatusToI18nKey[draftStatus];
  } else if (status === DP_STATUS.ISSUING_BANK_RELEASED) {
    return '';
  } else {
    if (hasPartyAction) {
      return dpSubStatusToI18nKey.makerToReview;
    } else {
      if (status === DP_STATUS.BANK_TO_REVIEW) {
        return bankToReviewToI18nKey[
          currentHolderRole as KeyOf<typeof bankToReviewToI18nKey>
        ];
      } else {
        return dpSubStatusToI18nKey[status];
      }
    }
  }
};

const locAmendMainStatusToI18nKey = {
  [AMENDMENT_STATUS.PROPOSAL.key]:
    'features.DcList.format.text.draftInProgress',
  [AMENDMENT_STATUS.PROPOSAL_APPLICANT.key]:
    'features.DcList.format.text.draftInProgress',
  [AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.key]:
    'features.DcList.format.text.draftInProgress',
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT.key]:
    'features.DcList.format.text.draftText',
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_APPLIED.key]:
    'features.DcList.format.text.draftText',
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_ENDORSE.key]:
    'features.DcList.format.text.draftTextEndorsed',
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_EDIT.key]:
    'features.DcList.format.text.draftTextEdited',
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_REJECT.key]:
    'features.DcList.format.text.draftTextReturned',
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_RETURNED.key]:
    'features.DcList.format.text.amendmentReturned',
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_APPLIED.key]:
    'features.DcList.format.text.draftText',
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_ENDORSE.key]:
    'features.DcList.format.text.draftTextEndorsed',
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_EDIT.key]:
    'features.DcList.format.text.draftTextEdited',
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_REJECT.key]:
    'features.DcList.format.text.draftTextReturned',
  [AMENDMENT_STATUS.ENDORSEMENT_ISSUING_BANK.key]:
    'features.DcList.format.text.amendmentRequested',
  [AMENDMENT_STATUS.ENDORSEMENT_PREV_CONFIRMING_BANK.key]:
    'features.DcList.format.text.amended',
  [AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK.key]:
    'features.DcList.format.text.amended',
  [AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK.key]:
    'features.DcList.format.text.amended',
  [AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK.key]:
    'features.DcList.format.text.amended',
  [AMENDMENT_STATUS.CONCLUSION.key]: 'features.DcList.format.text.amended',
  [AMENDMENT_STATUS.ACCEPTED.key]: 'features.DcList.format.text.amended',
  [AMENDMENT_STATUS.ISSUED_OFF_CONTOUR.key]:
    'features.DcList.format.text.issuedOffContour',
  [AMENDMENT_STATUS.REJECTED.key]:
    'features.DcList.format.text.amendmentRejected',
  [AMENDMENT_STATUS.DISCARDED.key]: 'features.DcList.format.text.discarded',
  [AMENDMENT_STATUS.TERMINATED.key]: 'features.DcList.format.text.terminated',
  [AMENDMENT_STATUS.CANCELLED.key]: 'features.DcList.format.text.cancelled'
};

export const translateLocAmendMainStatus = (
  status: KeyOf<typeof locAmendMainStatusToI18nKey>
) => {
  return locAmendMainStatusToI18nKey[status];
};

const locAmendSubStatusToI18nKey = {
  makerToReview: 'common.text.makerToReview',
  [DRAFT_STATUS.EDIT]: 'common.text.makerToReview',
  [DRAFT_STATUS.VERIFY]: 'common.text.nextPartyToReview',
  [DRAFT_STATUS.APPROVE]: 'common.text.nextPartyToReview',

  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT.key]:
    'features.DcList.format.text.applicantToReview',
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_APPLIED.key]:
    'features.DcList.format.text.applicantToReview',
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_ENDORSE.key]:
    'features.DcList.format.text.applicantToReview',
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_EDIT.key]:
    'features.DcList.format.text.applicantToReview',
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_REJECT.key]:
    'features.DcList.format.text.applicantToReview',
  [AMENDMENT_STATUS.NEGOTIATION_APPLICANT_RETURNED.key]:
    'features.DcList.format.text.applicantToReview',
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_APPLIED.key]:
    'features.DcList.format.text.beneficiaryToReview',
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_ENDORSE.key]:
    'features.DcList.format.text.beneficiaryToReview',
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_EDIT.key]:
    'features.DcList.format.text.beneficiaryToReview',
  [AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY_REJECT.key]:
    'features.DcList.format.text.beneficiaryToReview',
  [AMENDMENT_STATUS.ENDORSEMENT_ISSUING_BANK.key]:
    'features.DcList.format.text.issuingBankToReview',
  [AMENDMENT_STATUS.ENDORSEMENT_PREV_CONFIRMING_BANK.key]:
    'features.DcList.format.text.prevConfirmingBankToReview',
  [AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK.key]:
    'features.DcList.format.text.confirmingBankToReview',
  [AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK.key]:
    'features.DcList.format.text.nominatedBankToReview',
  [AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK.key]:
    'features.DcList.format.text.advisingBankToReview',
  [AMENDMENT_STATUS.CONCLUSION.key]:
    'features.DcList.format.text.beneficiaryToReview'
};

export const translateLocAmendSubStatus = (
  hasPartyAction: boolean | undefined,
  status: KeyOf<typeof locAmendSubStatusToI18nKey> | null,
  draftStatus?: KeyOf<typeof locAmendSubStatusToI18nKey> | boolean | null
) => {
  if (draftStatus) {
    return locAmendSubStatusToI18nKey[
      draftStatus as KeyOf<typeof locAmendSubStatusToI18nKey>
    ];
  } else {
    if (hasPartyAction) {
      return locAmendSubStatusToI18nKey.makerToReview;
    } else {
      return status ? locAmendSubStatusToI18nKey[status] : undefined;
    }
  }
};

const locAmendOverallStatusToI18nKey = {
  [DC_AMENDMENT_ACCEPTANCE.ACCEPTED]: 'features.DcList.format.text.amended',
  [DC_AMENDMENT_ACCEPTANCE.ISSUED_OFF_CONTOUR]:
    'features.DcList.format.text.issuedOffContour',
  [DC_AMENDMENT_ACCEPTANCE.REJECTED]:
    'features.DcList.format.text.amendmentRejected',
  [DC_AMENDMENT_ACCEPTANCE.CANCELLED]: 'features.DcList.format.text.cancelled'
};

export const translateLocAmendOverallStatus = (
  overallStatus: KeyOf<typeof locAmendOverallStatusToI18nKey>
) => {
  return locAmendOverallStatusToI18nKey[overallStatus];
};

const locAmendStatusForMultipleRecordsToI18nKey = {
  [DC_AMENDMENT_ACCEPTANCE.ACTIVE]:
    'features.DcList.components.DcTableRow.label.inProgress',
  [DC_AMENDMENT_ACCEPTANCE.ACCEPTED]: 'features.DcList.format.text.amended',
  [DC_AMENDMENT_ACCEPTANCE.ISSUED_OFF_CONTOUR]:
    'features.DcList.format.text.issuedOffContour',
  [DC_AMENDMENT_ACCEPTANCE.REJECTED]:
    'features.DcList.format.text.amendmentRejected',
  [DC_AMENDMENT_ACCEPTANCE.DISCARDED]: 'features.DcList.format.text.discarded',
  [DC_AMENDMENT_ACCEPTANCE.TERMINATED]:
    'features.DcList.format.text.terminated',
  [DC_AMENDMENT_ACCEPTANCE.CANCELLED]: 'features.DcList.format.text.cancelled'
};

export const translateLocAmendStatusForMultipleRecords = (
  overallStatus: KeyOf<typeof locAmendStatusForMultipleRecordsToI18nKey>
) => {
  return locAmendStatusForMultipleRecordsToI18nKey[overallStatus];
};
