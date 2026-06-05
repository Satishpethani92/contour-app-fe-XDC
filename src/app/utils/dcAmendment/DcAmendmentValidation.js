import { get } from 'lodash';

import { TYPE_CREDIT } from '../../components/LcForm/sections/AvailableBySection/constants';
import { guessAvailableBy } from '../../components/LcForm/utils';
import {
  DC_AMENDMENT_ACTION_TYPE,
  DC_AMENDMENT_DRAFT_FLOW
} from '../../constant/DCAmendment';
import { DC_FORM_VALIDATION_ERROR } from '../../constant/DcForm';
import { checkIfTransportDocumentIncomplete } from 'src/app/utils/common';

export const validateDcAmendment = (formData, actionType, draftFlow) => {
  if (draftFlow) {
    switch (draftFlow) {
      case DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_APPLICANT:
      case DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_BENEFICIARY:
      case DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_ISSUING_BANK:
      case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY:
      case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK:
      case DC_AMENDMENT_DRAFT_FLOW.APPLICANT_SUBMIT_AMENDMENT:
      case DC_AMENDMENT_DRAFT_FLOW.BENEFICIARY_NEGOTIATION_EDIT:
        return validateAmendmentProposalPayload(formData);
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK:
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK:
        return validateConfirmingBankEndorsementPayload(formData);
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK:
        return validateAvailableWithBankEndorsementPayload(formData);
      case DC_AMENDMENT_DRAFT_FLOW.BANK_ADVISE_NEW_ADVISING_BANK:
        return validateAdvisingBankEndorsementPayload(formData);
      default:
        return { isValid: true };
    }
  } else if (actionType) {
    switch (actionType) {
      case DC_AMENDMENT_ACTION_TYPE.SUBMIT_TO_ISSUING_BANK:
      case DC_AMENDMENT_ACTION_TYPE.SEND_TO_BENEFICIARY:
      case DC_AMENDMENT_ACTION_TYPE.SEND_TO_APPLICANT:
        return validateAmendmentProposalPayload(formData);
      case DC_AMENDMENT_ACTION_TYPE.ADVISE_WITH_CONFIRMATION_BY_NEW_CONFIRMING_BANK:
      case DC_AMENDMENT_ACTION_TYPE.ADVISE_WITHOUT_CONFIRMATION_BY_NEW_CONFIRMING_BANK:
        return validateConfirmingBankEndorsementPayload(formData);
      case DC_AMENDMENT_ACTION_TYPE.ADVISE_BY_NEW_AVAILABLE_WITH_BANK:
        return validateAvailableWithBankEndorsementPayload(formData);
      case DC_AMENDMENT_ACTION_TYPE.ADVISE_BY_NEW_ADVISING_BANK:
        return validateAdvisingBankEndorsementPayload(formData);
      default:
        return { isValid: true };
    }
  }
};

const pushErrorMap = (destMap, fieldName, error) => {
  if (destMap.get(fieldName)) {
    destMap.get(fieldName).add(error);
  } else {
    destMap.set(fieldName, new Set([error]));
  }
};

const validateAmendmentProposalPayload = formData => {
  const errorMap = new Map(
    REQUIRED_FIELDS.filter(key => {
      if (key === 'typeCredit') {
        return (
          !get(formData, 'typeCredit') &&
          !(
            Array.isArray(formData.typeCredits) &&
            formData.typeCredits.length > 0
          )
        );
      }
      return !get(formData, key);
    }).map(key => [key, new Set([DC_FORM_VALIDATION_ERROR.REQUIRED])])
  );

  //Add error for transport document empty
  const isTransportDocumentIncomplete =
    checkIfTransportDocumentIncomplete(formData);

  isTransportDocumentIncomplete &&
    pushErrorMap(
      errorMap,
      'documentsRequired',
      DC_FORM_VALIDATION_ERROR.REQUIRED
    );

  if (Array.isArray(formData.otherDocumentsRequired)) {
    const invalidOtherDocumentsRequired = formData.otherDocumentsRequired.find(
      it => !it.documentType
    );
    const otherDocumentSet = new Set(
      formData.otherDocumentsRequired.map(it => it.documentType)
    );
    const hasDuplicatedOtherDocument =
      otherDocumentSet.size < formData.otherDocumentsRequired.length;
    if (invalidOtherDocumentsRequired) {
      pushErrorMap(
        errorMap,
        'otherDocumentsRequired',
        DC_FORM_VALIDATION_ERROR.REQUIRED
      );
    }
    if (hasDuplicatedOtherDocument) {
      pushErrorMap(
        errorMap,
        'otherDocumentsRequired',
        DC_FORM_VALIDATION_ERROR.DUPLICATED_OTHER_DOCUMENTS
      );
    }
  }
  const availableBy = guessAvailableBy(
    formData.typeCredit,
    formData.availableBy,
    formData.deferredPaymentDetails,
    formData.draftsAt,
    formData.parties.drawee,
    formData.partyAddresses.drawee
  );
  switch (formData.typeCredit) {
    case TYPE_CREDIT.DEFERRED_PAYMENT:
      if (!formData.deferredPaymentDetails) {
        pushErrorMap(
          errorMap,
          'deferredPaymentDetails',
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      }
      break;
    case TYPE_CREDIT.ACCEPTANCE:
      if (!formData.draftsAt) {
        pushErrorMap(errorMap, 'draftsAt', DC_FORM_VALIDATION_ERROR.REQUIRED);
      }
      if (!formData.parties.drawee) {
        pushErrorMap(
          errorMap,
          'parties.drawee',
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      }
      if (!formData.partyAddresses.drawee) {
        pushErrorMap(
          errorMap,
          'partyAddresses.drawee',
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      }
      break;
    case TYPE_CREDIT.NEGOTIABLE_CREDIT:
      if (availableBy === TYPE_CREDIT.DEFERRED_PAYMENT) {
        if (!formData.deferredPaymentDetails) {
          pushErrorMap(
            errorMap,
            'deferredPaymentDetails',
            DC_FORM_VALIDATION_ERROR.REQUIRED
          );
        }
      } else if (availableBy === TYPE_CREDIT.ACCEPTANCE) {
        if (!formData.draftsAt) {
          pushErrorMap(errorMap, 'draftsAt', DC_FORM_VALIDATION_ERROR.REQUIRED);
        }
        if (!formData.parties.drawee) {
          pushErrorMap(
            errorMap,
            'parties.drawee',
            DC_FORM_VALIDATION_ERROR.REQUIRED
          );
        }
        if (!formData.partyAddresses.drawee) {
          pushErrorMap(
            errorMap,
            'partyAddresses.drawee',
            DC_FORM_VALIDATION_ERROR.REQUIRED
          );
        }
      } else {
        throw new Error(
          'Negotiable credit does not have a valid available by value'
        );
      }
  }
  /* eslint-disable no-prototype-builtins */
  formData.typeCredits?.forEach(({ typeCredit, availableCreditsProps }) => {
    if (
      [TYPE_CREDIT.DEFERRED_PAYMENT, TYPE_CREDIT.NEGOTIABLE_CREDIT].includes(
        typeCredit
      )
    ) {
      if (
        availableCreditsProps?.hasOwnProperty('deferredPaymentDetails') &&
        !availableCreditsProps.deferredPaymentDetails
      ) {
        pushErrorMap(
          errorMap,
          `typeCredits.${typeCredit}.availableCreditsProps.deferredPaymentDetails`,
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      }
    }

    if (
      [TYPE_CREDIT.ACCEPTANCE, TYPE_CREDIT.NEGOTIABLE_CREDIT].includes(
        typeCredit
      )
    ) {
      if (
        availableCreditsProps?.hasOwnProperty('draftsAt') &&
        !availableCreditsProps.draftsAt
      ) {
        pushErrorMap(
          errorMap,
          `typeCredits.${typeCredit}.availableCreditsProps.draftsAt`,
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      }
      if (
        availableCreditsProps?.hasOwnProperty('drawee') &&
        !availableCreditsProps.drawee
      ) {
        pushErrorMap(
          errorMap,
          `typeCredits.${typeCredit}.availableCreditsProps.drawee`,
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      }
      if (
        availableCreditsProps?.hasOwnProperty('draweeAddress') &&
        !availableCreditsProps.draweeAddress
      ) {
        pushErrorMap(
          errorMap,
          `typeCredits.${typeCredit}.availableCreditsProps.draweeAddress`,
          DC_FORM_VALIDATION_ERROR.REQUIRED
        );
      }
    }
  });

  if (formData.parties.availableWithBank === undefined) {
    pushErrorMap(
      errorMap,
      'parties.availableWithBank',
      DC_FORM_VALIDATION_ERROR.REQUIRED
    );
  }

  if (
    formData.shipment === 'LATEST_DATE_OF_SHIPMENT' &&
    !formData.lastShipmentDate
  ) {
    pushErrorMap(
      errorMap,
      'lastShipmentDate',
      DC_FORM_VALIDATION_ERROR.REQUIRED
    );
  } else if (
    formData.shipment === 'SHIPMENT_PERIOD' &&
    !formData.shipmentPeriod
  ) {
    pushErrorMap(errorMap, 'shipmentPeriod', DC_FORM_VALIDATION_ERROR.REQUIRED);
  } else if (!formData.lastShipmentDate && !formData.shipmentPeriod) {
    pushErrorMap(errorMap, 'shipment', DC_FORM_VALIDATION_ERROR.REQUIRED);
  }

  if (['WITH', 'MAY_ADD'].includes(formData.confirmation)) {
    if (!formData.parties.confirmingBank) {
      pushErrorMap(
        errorMap,
        'parties.confirmingBank',
        DC_FORM_VALIDATION_ERROR.REQUIRED
      );
    }
  }

  if (formData.amount) {
    const amountValues = formData.amount.split(' ');
    const amountValue = Number(amountValues[0]);
    if (amountValue <= 0) {
      pushErrorMap(errorMap, 'amount', DC_FORM_VALIDATION_ERROR.REQUIRED);
    }
  }

  if (formData.applicableRules === 'OTHER' && !formData.otherApplicableRules) {
    pushErrorMap(
      errorMap,
      'otherApplicableRules',
      DC_FORM_VALIDATION_ERROR.REQUIRED
    );
  }

  return {
    errors: { errorMap },
    isValid: errorMap.size === 0
  };
};

const validateConfirmingBankEndorsementPayload = formData => {
  const errorMap = new Map();

  if (!get(formData, 'confirmedLCRef')?.trim()) {
    pushErrorMap(errorMap, 'confirmedLCRef', DC_FORM_VALIDATION_ERROR.REQUIRED);
  }

  return {
    errors: { errorMap },
    isValid: errorMap.size === 0
  };
};

const validateAvailableWithBankEndorsementPayload = formData => {
  const errorMap = new Map();

  if (!get(formData, 'availableWithLCRef')?.trim()) {
    pushErrorMap(
      errorMap,
      'availableWithLCRef',
      DC_FORM_VALIDATION_ERROR.REQUIRED
    );
  }

  return {
    errors: { errorMap },
    isValid: errorMap.size === 0
  };
};

const validateAdvisingBankEndorsementPayload = formData => {
  const errorMap = new Map();

  if (!get(formData, 'advisedLCRef')?.trim()) {
    pushErrorMap(errorMap, 'advisedLCRef', DC_FORM_VALIDATION_ERROR.REQUIRED);
  }

  return {
    errors: { errorMap },
    isValid: errorMap.size === 0
  };
};

export const dcAmendmentErrorMapToJson = errorMap => {
  if (errorMap) {
    return [...errorMap.entries()].map(([key, value]) => [
      key,
      [...value.values()]
    ]);
  } else {
    return [];
  }
};

export const jsonToDCAmendmentErrorMap = json => {
  if (Array.isArray(json)) {
    return new Map(json.map(([key, value]) => [key, new Set(value)]));
  } else {
    return new Map();
  }
};

const REQUIRED_FIELDS = [
  'expiryDate',
  'placePresentation',
  'applicableRules',
  'amount',
  'typeCredit',
  'goods',
  'confirmation',

  'parties.beneficiary',
  'parties.issuer',
  'parties.advisingBank',

  'partyAddresses.applicant',
  'partyAddresses.beneficiary',
  'partyAddresses.issuer',
  'partyAddresses.advisingBank'
];
