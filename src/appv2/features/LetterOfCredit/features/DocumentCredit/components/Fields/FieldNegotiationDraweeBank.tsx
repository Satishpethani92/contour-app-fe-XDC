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

export type FieldNegotiationDraweeBankProps = {
  noValidation?: boolean;
  isSwiftToggle: boolean;
};

const FieldNegotiationDraweeBank = ({
  noValidation,
  isSwiftToggle
}: FieldNegotiationDraweeBankProps) => {
  const {
    formPartyKeys: { negotiationDraweeBank },
    setPartyFormValue
  } = useFormParty();

  const {
    isExternalPartyDisplayNameFieldHidden,
    getExternalPartyFieldProps,
    updateExternalPartyDisplayName
  } = useFormExternalParty();
  const externalNegoatiationDraweeParty = getExternalPartyFieldProps(
    UserParty.negotiationDraweeBank
  );
  const showNegoDraweePartyFieldX500 = isExternalPartyDisplayNameFieldHidden(
    UserParty.negotiationDraweeBank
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
  const t = useAppI18nContext();

  const externalPartyFieldProps = externalNegoatiationDraweeParty?.fieldProps;

  return (
    <>
      <FormPanelContent>
        {showNegoDraweePartyFieldX500 ? (
          <div>
            <FormField
              name={negotiationDraweeBank.x500}
              fieldProps={{
                validation: noValidation ? undefined : emptyValidation,
                options: draweeBankOptions.options,
                onChange: (selected: string) => {
                  setPartyFormValue(
                    UserParty.negotiationDraweeBank,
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
          <FormField name={negotiationDraweeBank.externalDisplayName} />
        )}
        <FormField
          name={negotiationDraweeBank.legalName}
          fieldProps={{
            ...externalPartyFieldProps,
            validation: requiredValidationForExternalParties(
              UserParty.negotiationDraweeBank
            )
          }}
          onChange={e =>
            updateExternalPartyDisplayName(
              negotiationDraweeBank,
              e.target.value
            )
          }
        />
      </FormPanelContent>
      <FormPanelContent>
        <FormField
          name={negotiationDraweeBank.lei}
          fieldProps={{
            ...externalPartyFieldProps,
            required: false
          }}
        />
        <FormField
          name={negotiationDraweeBank.swiftbei}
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
          name={negotiationDraweeBank.address}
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

export default FieldNegotiationDraweeBank;
