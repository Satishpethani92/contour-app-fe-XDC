import React from 'react';
import { useMemo } from 'react';
import {
  FormField,
  FormPanelContent,
  getOptions
} from 'src/appv2/components/Form';
import { Confirmation, UserParty } from 'src/types';
import { AnyBank, Banks, Sections } from '../../form';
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
import { TagContainer, Tags } from '../DocumentCreditForm';
import { fontWeights } from 'src/app/ui/components/Variables';

interface FieldAvailableWithBankProps {
  isSwiftToggle: boolean;
}

const FieldAvailableWithBank = (props: FieldAvailableWithBankProps) => {
  const t = useAppI18nContext();
  const { fieldReadOnly } = useFormReadOnly();
  const { formValueDefault, formValue, setFormValue } = useFormValue();
  const {
    requiredValidation,
    requiredValidationForExternalParties,
    swiftCodeOrEmptyValidation
  } = useFormValidation();

  const {
    formPartyKeys: { issuingBank, advisingBank, availableWithBank },
    setPartyFormValue,
    resetPartyFormValue,
    setFormMainFlowType
  } = useFormParty();
  const {
    isExternalPartyDisplayNameFieldHidden,
    getExternalPartyFieldProps,
    updateExternalPartyDisplayName
  } = useFormExternalParty();
  const externalAvailableWithParty = getExternalPartyFieldProps(
    UserParty.availableWithBank
  );
  const showAvailablePartyX500 = isExternalPartyDisplayNameFieldHidden(
    UserParty.availableWithBank
  );
  const alerts = useFormSectionAlerts(Sections.banks, [availableWithBank]);
  const availableWithBankOptions = useFormOptions([
    'availableWithBankOptions',
    'x500',
    'name',
    [
      (options, formdata) =>
        formdata[issuingBank.x500] === formdata[advisingBank.x500]
          ? options.filter(
              ({ value }) =>
                value === formdata[issuingBank.x500] || value === AnyBank
            )
          : options
    ]
  ]);

  const availableBankSelected = useMemo(
    () => formValue[availableWithBank.x500],
    [availableWithBank.x500, formValue]
  );

  const anyAvailableBankSelected = useMemo(
    () => formValue[availableWithBank.x500] === AnyBank,
    [availableWithBank.x500, formValue]
  );
  const fieldProps = externalAvailableWithParty?.fieldProps;
  return (
    <>
      <FormPanelContent alerts={alerts?.[availableWithBank.x500]}>
        {showAvailablePartyX500 ? (
          <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
            <FormField
              name={availableWithBank.x500}
              fieldProps={{
                readOnly: fieldReadOnly(
                  availableWithBank.x500,
                  !!formValueDefault?.[Banks.availableWithLCRef]
                ),
                placeholder: t('common.placeholder.pleaseSelect'),
                validation: requiredValidation,
                options: availableWithBankOptions.options,
                onChange: (selected: string) => {
                  setPartyFormValue(
                    UserParty.availableWithBank,
                    selected,
                    availableWithBankOptions.state
                  );
                  if (selected === formValue[issuingBank.x500]) {
                    setFormValue({
                      [Banks.confirmation]: Confirmation.WITHOUT
                    });
                    resetPartyFormValue([UserParty.confirmingBank]);
                  }
                  if (selected !== AnyBank) {
                    setFormValue({ [Banks.nominatedBankCriteria]: null });
                  }
                  setFormMainFlowType({
                    [UserParty.availableWithBank]: selected
                  });
                },
                config: {
                  onSearch: availableWithBankOptions.search
                },
                sortOptionsConfig: {
                  optionsToAvoid: [
                    ...getOptions([AnyBank]),
                    ...availableWithBankOptions.optionsToAvoidSorting
                  ]
                }
              }}
            />
            {props.isSwiftToggle && (
              <TagContainer
                left="166px"
                style={{ width: 'fit-content' }}
                bottom="83%"
              >
                <Tags
                  text={t('common.label.AvailableWith/By')}
                  fontWeight={fontWeights.semiBold}
                  number="41a"
                />
              </TagContainer>
            )}
          </div>
        ) : (
          <FormField name={availableWithBank.externalDisplayName} />
        )}
        {availableBankSelected && !anyAvailableBankSelected && (
          <FormField
            name={availableWithBank.legalName}
            fieldProps={{
              ...fieldProps,
              validation: requiredValidationForExternalParties(
                UserParty.availableWithBank
              )
            }}
            onChange={e =>
              updateExternalPartyDisplayName(availableWithBank, e.target.value)
            }
          />
        )}
      </FormPanelContent>
      {availableBankSelected &&
        (anyAvailableBankSelected ? (
          <FormPanelContent>
            <FormField name={Banks.nominatedBankCriteria} />
            <></>
          </FormPanelContent>
        ) : (
          <>
            <FormPanelContent>
              <FormField
                name={availableWithBank.lei}
                fieldProps={{
                  ...fieldProps,
                  required: false
                }}
              />
              <FormField
                name={availableWithBank.swiftbei}
                fieldProps={{
                  ...fieldProps,
                  required: false,
                  validation:
                    fieldProps?.readOnly === false
                      ? swiftCodeOrEmptyValidation
                      : []
                }}
              />
            </FormPanelContent>
            <FormPanelContent separator>
              <FormField
                name={availableWithBank.address}
                fieldProps={{
                  validation:
                    requiredValidation ??
                    requiredValidationForExternalParties(
                      UserParty.availableWithBank
                    )
                }}
              />
              {formValue[Banks.availableWithLCRef] && (
                <FormField name={Banks.availableWithLCRef} />
              )}
            </FormPanelContent>
          </>
        ))}
    </>
  );
};

export default FieldAvailableWithBank;
