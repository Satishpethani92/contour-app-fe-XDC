import React from 'react';
import { FormField, FormPanelContent } from 'src/appv2/components/Form';
import { UserParty } from 'src/types';
import { Banks } from '../../form';
import {
  useFormExternalParty,
  useFormOptions,
  useFormParty,
  useFormReadOnly,
  useFormStatus,
  useFormValidation,
  useFormValue
} from '../../hooks';
import { useAppI18nContext } from '../../i18n';

const FieldConfirmingBank = () => {
  const t = useAppI18nContext();

  const { fieldReadOnly } = useFormReadOnly();
  const { isConfirm } = useFormStatus();
  const { formValueDefault, formValue } = useFormValue();
  const {
    requiredValidation,
    requiredValidationForExternalParties,
    swiftCodeOrEmptyValidation
  } = useFormValidation();
  const {
    formPartyKeys: { issuingBank, confirmingBank },
    setPartyFormValue,
    setFormMainFlowType
  } = useFormParty();

  const {
    isExternalPartyDisplayNameFieldHidden,
    getExternalPartyFieldProps,
    updateExternalPartyDisplayName
  } = useFormExternalParty();

  const externalConfirmingParty = getExternalPartyFieldProps(
    UserParty.confirmingBank
  );
  const showConfirmingBankX500Field = isExternalPartyDisplayNameFieldHidden(
    UserParty.confirmingBank
  );
  const confirmingBankOptions = useFormOptions([
    'confirmingBankOptions',
    'x500',
    'name',
    [[issuingBank.x500]]
  ]);
  const externalPartiesFieldProps = externalConfirmingParty?.fieldProps;
  return (
    <>
      <FormPanelContent>
        {showConfirmingBankX500Field ? (
          <FormField
            name={confirmingBank.x500}
            fieldProps={{
              readOnly: fieldReadOnly(
                confirmingBank.x500,
                !!formValueDefault?.[confirmingBank.x500] && isConfirm
              ),
              placeholder: t('common.placeholder.pleaseSelect'),
              validation: requiredValidation,
              options: confirmingBankOptions.options,
              onChange: (selected: string) => {
                setPartyFormValue(
                  UserParty.confirmingBank,
                  selected,
                  confirmingBankOptions.state
                );
                setFormMainFlowType({ [UserParty.confirmingBank]: selected });
              },
              config: {
                onSearch: confirmingBankOptions.search
              },
              sortOptionsConfig: {
                optionsToAvoid: confirmingBankOptions.optionsToAvoidSorting
              }
            }}
          />
        ) : (
          <FormField name={confirmingBank.externalDisplayName} />
        )}
        <FormField
          name={confirmingBank.legalName}
          fieldProps={{
            ...externalPartiesFieldProps,
            validation: requiredValidationForExternalParties(
              UserParty.confirmingBank
            )
          }}
          onChange={e =>
            updateExternalPartyDisplayName(confirmingBank, e.target.value)
          }
        />
      </FormPanelContent>
      <FormPanelContent>
        <FormField
          name={confirmingBank.lei}
          fieldProps={{
            ...externalPartiesFieldProps,
            required: false
          }}
        />
        <FormField
          name={confirmingBank.swiftbei}
          fieldProps={{
            ...externalPartiesFieldProps,
            required: false,
            validation:
              externalPartiesFieldProps?.readOnly === false
                ? swiftCodeOrEmptyValidation
                : []
          }}
        />
      </FormPanelContent>
      <FormPanelContent>
        <FormField
          name={confirmingBank.address}
          fieldProps={{
            validation:
              requiredValidation ??
              requiredValidationForExternalParties(UserParty.confirmingBank)
          }}
        />
        {formValue[Banks.confirmedLCRef] && (
          <FormField name={Banks.confirmedLCRef} />
        )}
      </FormPanelContent>
    </>
  );
};

export default FieldConfirmingBank;
