import React from 'react';
import { FormField, FormPanelContent } from 'src/appv2/components/Form';
import { UserParty } from 'src/types';
import {
  useFormExternalParty,
  useFormOptions,
  useFormParty,
  useFormValidation
} from '../../hooks';
import { TagContainer, Tags } from '../DocumentCreditForm';
import { fontWeights } from 'src/app/ui/components/Variables';
import { useAppI18nContext } from 'src/appv2/i18n';

export type FieldAcceptanceDraweeBankProps = {
  noValidation?: boolean;
  isSwiftToggle: boolean;
};

const FieldAcceptanceDraweeBank = ({
  noValidation,
  isSwiftToggle
}: FieldAcceptanceDraweeBankProps) => {
  const {
    formPartyKeys: { acceptanceDraweeBank },
    setPartyFormValue
  } = useFormParty();
  const t = useAppI18nContext();
  const {
    isExternalPartyDisplayNameFieldHidden,
    getExternalPartyFieldProps,
    updateExternalPartyDisplayName
  } = useFormExternalParty();
  const externalAcceptanceDraweeParty = getExternalPartyFieldProps(
    UserParty.acceptanceDraweeBank
  );
  const showDraweeBankX500Field = isExternalPartyDisplayNameFieldHidden(
    UserParty.acceptanceDraweeBank
  );
  const {
    emptyValidation,
    requiredValidationForExternalParties,
    swiftCodeOrEmptyValidation
  } = useFormValidation();
  const draweeBankOptions = useFormOptions([
    'draweeBankOptions',
    'x500',
    'name'
  ]);

  const externalPartyFieldProps = externalAcceptanceDraweeParty?.fieldProps;

  return (
    <>
      <FormPanelContent>
        {showDraweeBankX500Field ? (
          <div style={{ marginBottom: isSwiftToggle ? '-24px' : 0 }}>
            <FormField
              name={acceptanceDraweeBank.x500}
              fieldProps={{
                validation: noValidation ? undefined : emptyValidation,
                options: draweeBankOptions.options,
                onChange: (selected: string) => {
                  setPartyFormValue(
                    UserParty.acceptanceDraweeBank,
                    selected,
                    draweeBankOptions.state
                  );
                },
                config: {
                  onSearch: draweeBankOptions.search
                },
                sortOptionsConfig: {
                  optionsToAvoid: draweeBankOptions.optionsToAvoidSorting
                }
              }}
            />
            {isSwiftToggle && (
              <TagContainer
                left="114px"
                style={{ width: 'fit-content' }}
                bottom="85%"
              >
                <Tags
                  text={t('common.label.Drawee')}
                  fontWeight={fontWeights.semiBold}
                  number="42a"
                />
              </TagContainer>
            )}
          </div>
        ) : (
          <FormField name={acceptanceDraweeBank.externalDisplayName} />
        )}
        <FormField
          name={acceptanceDraweeBank.legalName}
          fieldProps={{
            ...externalPartyFieldProps,
            validation: requiredValidationForExternalParties(
              UserParty.acceptanceDraweeBank
            )
          }}
          onChange={e =>
            updateExternalPartyDisplayName(acceptanceDraweeBank, e.target.value)
          }
        />
      </FormPanelContent>
      <FormPanelContent>
        <FormField
          name={acceptanceDraweeBank.lei}
          fieldProps={{
            ...externalPartyFieldProps,
            required: false
          }}
        />
        <FormField
          name={acceptanceDraweeBank.swiftbei}
          fieldProps={{
            ...externalPartyFieldProps,
            required: false,
            validation:
              externalPartyFieldProps?.readOnly === false
                ? swiftCodeOrEmptyValidation
                : []
          }}
        />
      </FormPanelContent>
      <FormPanelContent>
        <FormField
          name={acceptanceDraweeBank.address}
          fieldProps={
            noValidation
              ? {
                  required: false
                }
              : {
                  validation: emptyValidation
                }
          }
          margin="none"
        />
        <></>
      </FormPanelContent>
    </>
  );
};

export default FieldAcceptanceDraweeBank;
