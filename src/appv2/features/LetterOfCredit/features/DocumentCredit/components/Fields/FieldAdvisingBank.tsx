import React from 'react';
import { FormField, FormPanelContent } from 'src/appv2/components/Form';
import { Confirmation, UserParty } from 'src/types';
import { Banks, Sections } from '../../form';
import {
  useFormExternalParty,
  useFormOptions,
  useFormParty,
  useFormReadOnly,
  useFormSectionAlerts,
  useFormValidation,
  useFormValue
} from '../../hooks';
import { useAppI18nContext } from '../../i18n';

const FieldAdvisingBank = () => {
  const t = useAppI18nContext();
  const { fieldReadOnly } = useFormReadOnly();
  const { formValueDefault, formValue, setFormValue } = useFormValue();
  const {
    formPartyKeys: { issuingBank, advisingBank },
    setPartyFormValue,
    resetPartyFormValue,
    setFormMainFlowType
  } = useFormParty();
  const {
    isExternalPartyDisplayNameFieldHidden,
    getExternalPartyFieldProps,
    updateExternalPartyDisplayName
  } = useFormExternalParty();
  const externalAdvisingParty = getExternalPartyFieldProps(
    UserParty.advisingBank
  );
  const showAdvisingBankX500Field = isExternalPartyDisplayNameFieldHidden(
    UserParty.advisingBank
  );
  const advisingBankOptions = useFormOptions([
    'advisingBankOptions',
    'x500',
    'name'
  ]);
  const {
    requiredValidation,
    requiredValidationForExternalParties,
    swiftCodeOrEmptyValidation
  } = useFormValidation();
  const alerts = useFormSectionAlerts(Sections.banks, [advisingBank]);

  return (
    <>
      <FormPanelContent alerts={alerts?.[advisingBank.x500]}>
        {showAdvisingBankX500Field ? (
          <FormField
            name={advisingBank.x500}
            fieldProps={{
              readOnly: fieldReadOnly(
                advisingBank.x500,
                !!formValueDefault?.[Banks.advisedLCRef]
              ),
              placeholder: t('common.placeholder.pleaseSelect'),
              validation: requiredValidation,
              options: advisingBankOptions.options,
              onChange: (selected: string) => {
                setPartyFormValue(
                  UserParty.advisingBank,
                  selected,
                  advisingBankOptions.state
                );
                if (selected === formValue[issuingBank.x500]) {
                  setFormValue({ [Banks.confirmation]: Confirmation.WITHOUT });
                  resetPartyFormValue([UserParty.confirmingBank]);
                }
                setFormMainFlowType({ [UserParty.advisingBank]: selected });
              },
              config: {
                onSearch: advisingBankOptions.search
              },
              sortOptionsConfig: {
                optionsToAvoid: advisingBankOptions.optionsToAvoidSorting
              }
            }}
          />
        ) : (
          <FormField name={advisingBank.externalDisplayName} />
        )}
        <FormField
          name={advisingBank.legalName}
          fieldProps={{
            ...externalAdvisingParty?.fieldProps,
            validation: requiredValidationForExternalParties(
              UserParty.advisingBank
            )
          }}
          onChange={e =>
            updateExternalPartyDisplayName(advisingBank, e.target.value)
          }
        />
      </FormPanelContent>
      <FormPanelContent>
        <FormField
          name={advisingBank.lei}
          fieldProps={{ ...externalAdvisingParty?.fieldProps, required: false }}
        />
        <FormField
          name={advisingBank.swiftbei}
          fieldProps={{
            ...externalAdvisingParty?.fieldProps,
            required: false,
            validation:
              externalAdvisingParty?.fieldProps?.readOnly === false
                ? swiftCodeOrEmptyValidation
                : []
          }}
        />
      </FormPanelContent>
      <FormPanelContent separator>
        <FormField
          name={advisingBank.address}
          fieldProps={{
            validation:
              requiredValidation ??
              requiredValidationForExternalParties(UserParty.advisingBank)
          }}
        />
        {formValue[Banks.advisedLCRef] && (
          <FormField name={Banks.advisedLCRef} />
        )}
      </FormPanelContent>
    </>
  );
};

export default FieldAdvisingBank;
