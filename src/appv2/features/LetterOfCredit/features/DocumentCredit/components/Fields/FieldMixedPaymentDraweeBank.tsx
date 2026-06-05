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

export type FieldMixedPaymentDraweeBankProps = {
  noValidation?: boolean;
  isSwiftToggle: boolean;
};

const FieldMixedPaymentDraweeBank = ({
  noValidation,
  isSwiftToggle
}: FieldMixedPaymentDraweeBankProps) => {
  const {
    formPartyKeys: { mixedPaymentDraweeBank },
    setPartyFormValue
  } = useFormParty();
  const t = useAppI18nContext();
  const {
    isExternalPartyDisplayNameFieldHidden,
    getExternalPartyFieldProps,
    updateExternalPartyDisplayName
  } = useFormExternalParty();
  const externalMixedPaymentDraweeParty = getExternalPartyFieldProps(
    UserParty.mixedPaymentDraweeBank
  );
  const showDraweeBankX500Field = isExternalPartyDisplayNameFieldHidden(
    UserParty.mixedPaymentDraweeBank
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
  const externalPartyFieldProps = externalMixedPaymentDraweeParty?.fieldProps;

  return (
    <>
      <FormPanelContent>
        {showDraweeBankX500Field ? (
          <div style={{ marginBottom: isSwiftToggle ? '-24px' : 0 }}>
            <FormField
              name={mixedPaymentDraweeBank.x500}
              fieldProps={{
                validation: noValidation ? undefined : emptyValidation,
                options: draweeBankOptions.options,
                onChange: (selected: string) => {
                  setPartyFormValue(
                    UserParty.mixedPaymentDraweeBank,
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
          <FormField name={mixedPaymentDraweeBank.externalDisplayName} />
        )}
        <FormField
          name={mixedPaymentDraweeBank.legalName}
          fieldProps={{
            ...externalPartyFieldProps,
            validation: requiredValidationForExternalParties(
              UserParty.mixedPaymentDraweeBank
            )
          }}
          onChange={e =>
            updateExternalPartyDisplayName(
              mixedPaymentDraweeBank,
              e.target.value
            )
          }
        />
      </FormPanelContent>
      <FormPanelContent>
        <FormField
          name={mixedPaymentDraweeBank.lei}
          fieldProps={{
            ...externalPartyFieldProps,
            required: false
          }}
        />
        <FormField
          name={mixedPaymentDraweeBank.swiftbei}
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
          name={mixedPaymentDraweeBank.address}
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

export default FieldMixedPaymentDraweeBank;
