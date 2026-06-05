import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { FormFieldValidation, validator } from 'src/appv2/components/Form';
import {
  FlowAmendment,
  FlowApplicationDraft,
  UserPartiesAllowedToBeExternalType
} from 'src/types';
import { Banks, Validation } from '../form';
import { useAppI18nContext } from '../i18n';
import { formdataSelector } from '../redux';
import useFormExternalParty from './useFormExternalParty';
import useFormFlow from './useFormFlow';

const flowWithValidation: string[] = [
  FlowApplicationDraft.ISSUING_BANK_ISSUE,
  FlowApplicationDraft.ISSUING_BANK_ISSUE_EDIT,
  FlowAmendment.CREATE_AMENDMENT,
  FlowAmendment.PROPOSE_AMENDMENT_TO_BENEFICIARY,
  FlowAmendment.PROPOSE_AMENDMENT_TO_ISSUING_BANK,
  FlowAmendment.PROPOSE_AMENDMENT_TO_APPLICANT,
  FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY,
  FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK,
  FlowAmendment.BENEFICIARY_NEGOTIATION_EDIT
];

const flowToIssuer: string[] = [
  FlowApplicationDraft.SUBMIT_APPLICATION_TO_ISSUING_BANK,
  FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK,
  FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK_EDIT
];

const editFormFlows: string[] = [
  FlowApplicationDraft.SEND_APPLICATION_TO_BENEFICIARY,
  FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_BENEFICIARY,
  FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_APPLICANT_EDIT,
  FlowApplicationDraft.SUBMIT_APPLICATION_TO_ISSUING_BANK,
  FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK,
  FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK_EDIT,
  FlowApplicationDraft.BANK_REJECT_ISSUING_BANK_EDIT,
  FlowApplicationDraft.ISSUING_BANK_ISSUE_EDIT,
  FlowAmendment.CREATE_AMENDMENT,
  FlowAmendment.PROPOSE_AMENDMENT_TO_BENEFICIARY,
  FlowAmendment.PROPOSE_AMENDMENT_TO_ISSUING_BANK,
  FlowAmendment.PROPOSE_AMENDMENT_TO_APPLICANT,
  FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY,
  FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK,
  FlowAmendment.BENEFICIARY_NEGOTIATION_EDIT
];

type UseFormValidation = {
  emptyValidation: FormFieldValidation[];
  documentsValidation: FormFieldValidation[];
  otherDocumentsValidation: FormFieldValidation[];
  requiredValidation: FormFieldValidation[] | undefined;
  swiftCodeOrEmptyValidation: FormFieldValidation[];
  validation: typeof Validation;
  requiredValidationForExternalParties: (
    p: UserPartiesAllowedToBeExternalType
  ) => FormFieldValidation[] | undefined;
  availableByValidation: FormFieldValidation[] | undefined;
};

export default (): UseFormValidation => {
  const formValue = useSelector(formdataSelector);
  const { flow } = useFormFlow();
  const t = useAppI18nContext();
  const emptyValidation = useMemo(() => [Validation.isEmpty], []);
  const { getExternalPartyFieldProps } = useFormExternalParty();

  const documentsValidation = useMemo(
    () => [Validation.isDocumentNotSelected],
    []
  );

  const otherDocumentsValidation = useMemo(
    () => [Validation.isEmpty, Validation.isDocumentExists(t)],
    [t]
  );

  const isFlowRequiredEmptyValidation =
    flow &&
    ((flowToIssuer.includes(flow) && !formValue[Banks.waiver]) ||
      flowWithValidation.includes(flow));

  const requiredValidation = useMemo(
    () => (isFlowRequiredEmptyValidation ? emptyValidation : undefined),
    [emptyValidation, isFlowRequiredEmptyValidation]
  );

  const requiredValidationForExternalParties = useCallback(
    (party: UserPartiesAllowedToBeExternalType) => {
      const isExternalPartySelected = getExternalPartyFieldProps(party);
      return isExternalPartySelected ? emptyValidation : undefined;
    },
    [emptyValidation, getExternalPartyFieldProps]
  );

  const swiftCodeOrEmptyValidation = validator((val: string) => {
    const hasError = !(
      !val || new RegExp(/^((\w{8,8})|(\w{11,11}))$/).test(val)
    );
    return hasError;
  }, 'validation_swiftBei');

  const isFlowRequiredAvailableByValidation =
    flow && editFormFlows.includes(flow);

  const availableByValidation = useMemo(() => {
    return isFlowRequiredEmptyValidation
      ? [Validation.isEmpty, Validation.isMultipleAvailableBy]
      : isFlowRequiredAvailableByValidation
      ? [Validation.isMultipleAvailableBy]
      : undefined;
  }, [isFlowRequiredEmptyValidation, isFlowRequiredAvailableByValidation]);

  return useMemo(
    () => ({
      emptyValidation,
      documentsValidation,
      otherDocumentsValidation,
      requiredValidation,
      validation: Validation,
      requiredValidationForExternalParties,
      availableByValidation,
      swiftCodeOrEmptyValidation: [swiftCodeOrEmptyValidation]
    }),
    [
      documentsValidation,
      emptyValidation,
      otherDocumentsValidation,
      requiredValidation,
      requiredValidationForExternalParties,
      availableByValidation,
      swiftCodeOrEmptyValidation
    ]
  );
};
