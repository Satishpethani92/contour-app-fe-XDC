import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Feature } from 'src/appv2/utils/version';
import {
  DcFlowType,
  FlowAmendment,
  FlowApplicationDraft,
  Nullable,
  UserPartiesAllowedToBeExternalInE2EFlowType,
  UserPartiesAllowedToBeExternalType
} from 'src/types';
import {
  getAlPartyFieldsKey,
  NotOnContour,
  PartyDetailsFieldsKey
} from '../form';
import { formCompatibleFeaturesSelector, formTypeSelector } from '../redux';
import useFormFlow from './useFormFlow';
import useFormReadOnly from './useFormReadOnly';
import useFormValue from './useFormValue';

const ValidExternalPartyTransactionSendToBeneActions: string[] = [
  FlowApplicationDraft.SEND_APPLICATION_TO_BENEFICIARY,
  FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_APPLICANT,
  FlowAmendment.PROPOSE_AMENDMENT_TO_BENEFICIARY,
  FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY
];

type ExternalPartyRelatedFieldprops = {
  fieldProps: {
    required: boolean;
    readOnly: boolean;
  };
};

type UseFormExternalParty = {
  isExternalPartyDisplayNameFieldHidden: (
    party: UserPartiesAllowedToBeExternalType,
    visible?: boolean
  ) => boolean;
  isPartyExternal: (party: UserPartiesAllowedToBeExternalType) => boolean;
  getExternalPartyFieldProps: (
    party: UserPartiesAllowedToBeExternalType
  ) => Nullable<ExternalPartyRelatedFieldprops>;
  isFormAllowedToHaveExternalParites: boolean;
  updateExternalPartyDisplayName: (
    partyKey: PartyDetailsFieldsKey,
    value: string
  ) => void;
  ValidExternalPartyTransactionSendToBeneActions: string[];
};

export default (): UseFormExternalParty => {
  const formType = useSelector(formTypeSelector);
  const formCompatibleFeatures = useSelector(formCompatibleFeaturesSelector);
  const { formValue, setFormValue } = useFormValue();
  const formPartyKeys = useMemo(getAlPartyFieldsKey, []);
  const { formFlowConfig } = useFormFlow();
  const { contextReadOnly, fieldReadOnly } = useFormReadOnly();
  const isFormAllowedToHaveExternalParites = useMemo(
    () =>
      formCompatibleFeatures.includes(Feature.DCApply) &&
      formType === DcFlowType.APPLY,

    [formCompatibleFeatures, formType]
  );

  const isExternalPartyAllowedInE2EFlow = useCallback(
    (party: UserPartiesAllowedToBeExternalType) =>
      Object.values(UserPartiesAllowedToBeExternalInE2EFlowType).some(
        p => p === party
      ),
    []
  );

  const isPartyExternal = useCallback(
    (party: UserPartiesAllowedToBeExternalType) => {
      if (!isFormAllowedToHaveExternalParites) return false;
      const fieldKey = formPartyKeys[party];
      return formValue[fieldKey.x500] === NotOnContour;
    },
    [formPartyKeys, formValue, isFormAllowedToHaveExternalParites]
  );

  const isExternalPartyDisplayNameFieldHidden = useCallback(
    (party: UserPartiesAllowedToBeExternalType) => {
      const external = isPartyExternal(party);
      const fieldKey = formPartyKeys[party];
      const isPartyExternalIn4EFlow = formValue[fieldKey.x500] === NotOnContour;
      if (
        (isFormAllowedToHaveExternalParites && external) ||
        (isExternalPartyAllowedInE2EFlow(party) && isPartyExternalIn4EFlow)
      ) {
        const isContextNotReadonly = !!(contextReadOnly !== true);
        const fieldProperty =
          formFlowConfig.fields[fieldKey.externalDisplayName];
        return fieldProperty?.hidden ?? isContextNotReadonly ?? false;
      }
      return true;
    },
    [
      isPartyExternal,
      formPartyKeys,
      formValue,
      isFormAllowedToHaveExternalParites,
      isExternalPartyAllowedInE2EFlow,
      contextReadOnly,
      formFlowConfig.fields
    ]
  );

  const getExternalPartyFieldProps = useCallback(
    (party: UserPartiesAllowedToBeExternalType) => {
      const fieldKey = formPartyKeys[party];
      const isNotOnContourSelected = formValue[fieldKey.x500] === NotOnContour;
      const partyReadOnlyField =
        fieldReadOnly(fieldKey.x500) ?? contextReadOnly;
      if (partyReadOnlyField || !isNotOnContourSelected) return null;

      if (!partyReadOnlyField && isNotOnContourSelected)
        return {
          fieldProps: {
            required: isNotOnContourSelected,
            readOnly: !isNotOnContourSelected
          }
        };
      return null;
    },
    [contextReadOnly, fieldReadOnly, formPartyKeys, formValue]
  );

  const updateExternalPartyDisplayName = useCallback(
    (partyKey: PartyDetailsFieldsKey, value: string) => {
      setFormValue({ [partyKey.externalDisplayName]: value });
    },
    [setFormValue]
  );

  return useMemo(
    () => ({
      isPartyExternal,
      isFormAllowedToHaveExternalParites,
      isExternalPartyDisplayNameFieldHidden,
      getExternalPartyFieldProps,
      updateExternalPartyDisplayName,
      ValidExternalPartyTransactionSendToBeneActions
    }),
    [
      isPartyExternal,
      isFormAllowedToHaveExternalParites,
      isExternalPartyDisplayNameFieldHidden,
      getExternalPartyFieldProps,
      updateExternalPartyDisplayName
    ]
  );
};
