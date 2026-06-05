import React from 'react';
import {
  FieldNestedBox,
  FormField,
  FormPanelContent
} from 'src/appv2/components/Form';
import { Banks, Negotiation } from '../../form';
import { useFormReadOnly, useFormValidation, useFormValue } from '../../hooks';
import { FieldNegotiationDraweeBank } from '../Fields';
import { TagContainer, Tags } from '../DocumentCreditForm';
import { useAppI18nContext } from 'src/appv2/i18n';
import { fontWeights } from 'src/app/ui/components/Variables';

export type FieldAvailableByNegotiationProps = {
  isNegotiationSelected?: boolean;
  isSwiftToggle: boolean;
};

const FieldAvailableByNegotiation = ({
  isNegotiationSelected,
  isSwiftToggle
}: FieldAvailableByNegotiationProps) => {
  const t = useAppI18nContext();
  const { contextReadOnly } = useFormReadOnly();
  const { emptyValidation } = useFormValidation();
  const { formValue, formValueDefault } = useFormValue();
  let nested = undefined;
  const negotiationValue = formValue[Banks.negotiation];
  if (isNegotiationSelected) {
    if (negotiationValue === Negotiation.paymentDetails) {
      nested = (
        <FormPanelContent>
          <div style={{ marginBottom: isSwiftToggle ? '-24px' : 0 }}>
            <FormField
              name={Banks.negotiationPaymentDetails}
              fieldProps={
                isNegotiationSelected
                  ? { validation: emptyValidation }
                  : { required: false }
              }
              margin="none"
            />
            {isSwiftToggle && (
              <TagContainer
                left="-70%"
                style={{ width: 'fit-content' }}
                bottom="110%"
              >
                <Tags
                  text={t('common.label.negotiationPaymentDetails')}
                  fontWeight={fontWeights.semiBold}
                  number="42P"
                />
              </TagContainer>
            )}
          </div>
        </FormPanelContent>
      );
    } else if (negotiationValue === Negotiation.draftsAt) {
      nested = (
        <>
          <FormPanelContent>
            <FormField
              name={Banks.negotiationDraftsAt}
              fieldProps={
                isNegotiationSelected
                  ? { validation: emptyValidation }
                  : { required: false }
              }
            />
            {isSwiftToggle && (
              <TagContainer
                left="-98%"
                style={{ width: 'fit-content' }}
                bottom="40%"
              >
                <Tags
                  text={t('field_acceptanceDraftsAt...')}
                  fontWeight={fontWeights.semiBold}
                  number="42C"
                />
              </TagContainer>
            )}
          </FormPanelContent>
          <FieldNegotiationDraweeBank
            noValidation={!isNegotiationSelected}
            isSwiftToggle={isSwiftToggle}
          />
        </>
      );
    }
  }

  const content = nested && (
    <FieldNestedBox
      plain
      margin={!contextReadOnly ? { left: 'large', top: 'small' } : undefined}
    >
      {nested}
    </FieldNestedBox>
  );

  return (
    <FormField
      name={Banks.negotiation}
      margin="none"
      fieldProps={{
        required: isNegotiationSelected,
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        valueDefault: formValueDefault?.[Banks.negotiation]
      }}
    >
      {content}
    </FormField>
  );
};

export default FieldAvailableByNegotiation;
