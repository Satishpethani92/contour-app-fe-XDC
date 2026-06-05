import React from 'react';
import {
  FieldNestedBox,
  FormField,
  FormPanelContent,
  CheckBoxGroupProps
} from 'src/appv2/components/Form';
import {
  Availability,
  AvailabilityType,
  FlowAmendment,
  UserParty
} from 'src/types';
import { Banks, Sections } from '../../form';
import {
  useFormFlow,
  useFormOptions,
  useFormParty,
  useFormSectionAlerts,
  useFormStatus,
  useFormValidation,
  useFormValue
} from '../../hooks';
import {
  FieldAcceptanceDraweeBank,
  FieldAvailableByNegotiation,
  FieldMixedPaymentDraweeBank
} from '../Fields';

import { formVersionSelector } from '../../redux';
import { useSelector } from 'react-redux';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { TagContainer, Tags } from '../DocumentCreditForm';
import { fontWeights } from 'src/app/ui/components/Variables';
import { useAppI18nContext } from 'src/appv2/i18n';

interface FieldAvailableByProps {
  isSwiftToggle: boolean;
}

const FieldAvailableBy = (props: FieldAvailableByProps) => {
  const { setFormValue } = useFormValue();
  const t = useAppI18nContext();
  const {
    resetPartyFormValue,
    formPartyKeys: {
      acceptanceDraweeBank,
      negotiationDraweeBank,
      mixedPaymentDraweeBank
    }
  } = useFormParty();
  const availabilityOptions = useFormOptions(['availabilityOptions']);
  const { emptyValidation, availableByValidation, requiredValidation } =
    useFormValidation();
  const { isEditMode } = useFormStatus();
  const formVersion = useSelector(formVersionSelector);
  const isMixedPaymentSupported = isVersionCompatible(
    Feature.MixedPayment,
    formVersion
  );
  const alerts = useFormSectionAlerts(Sections.banks, [
    acceptanceDraweeBank,
    negotiationDraweeBank,
    mixedPaymentDraweeBank
  ]);
  const { flow } = useFormFlow();

  return (
    <FormPanelContent
      alerts={
        alerts?.[acceptanceDraweeBank.x500] ||
        alerts?.[negotiationDraweeBank.x500] ||
        alerts?.[mixedPaymentDraweeBank.x500]
      }
    >
      <FormField
        name={Banks.typeCredits}
        fieldProps={{
          validation: isMixedPaymentSupported
            ? availableByValidation
            : requiredValidation,
          options: isMixedPaymentSupported
            ? availabilityOptions.options
            : availabilityOptions.options.filter(
                option => option.value !== Availability.MIXED_PAYMENT
              ),
          onChange: ({ value: selected }: { value: string[] }) => {
            const availabilityCallback: Record<AvailabilityType, () => void> = {
              [Availability.SIGHT]: () => {},
              [Availability.DEFERRED_PAYMENT]: () => {
                setFormValue({ [Banks.deferredPaymentDetails]: '' });
              },
              [Availability.ACCEPTANCE]: () => {
                setFormValue({ [Banks.acceptanceDraftsAt]: '' });
                resetPartyFormValue([UserParty.acceptanceDraweeBank]);
              },
              [Availability.NEGOTIABLE_CREDIT]: () => {
                setFormValue({
                  [Banks.negotiationPaymentDetails]: '',
                  [Banks.negotiationDraftsAt]: ''
                });
                resetPartyFormValue([UserParty.negotiationDraweeBank]);
              },
              [Availability.MIXED_PAYMENT]: () => {
                setFormValue({
                  [Banks.mixedPaymentDetails]: '',
                  [Banks.mixedPaymentDraftsAt]: ''
                });
                resetPartyFormValue([UserParty.mixedPaymentDraweeBank]);
              }
            };
            Object.values(Availability).forEach(availability => {
              if (!selected.includes(availability)) {
                availabilityCallback[availability]();
              }
            });
          },
          config: {
            children: (({
              option,
              checked: checkedArg,
              tracked,
              checkedDefault
            }) => {
              let nested = undefined;
              const checked = tracked
                ? checkedArg || checkedDefault
                : checkedArg;
              // Hide the nested elements during edit mode when uncheck
              const hideNested =
                !checkedArg &&
                (isEditMode || flow === FlowAmendment.CREATE_AMENDMENT);
              if (checked && !hideNested) {
                if (option.value === Availability.DEFERRED_PAYMENT) {
                  nested = (
                    <FormPanelContent>
                      <div
                        style={{
                          marginBottom: props.isSwiftToggle ? '-24px' : 0
                        }}
                      >
                        <FormField
                          name={Banks.deferredPaymentDetails}
                          fieldProps={
                            checkedArg
                              ? { validation: emptyValidation }
                              : { required: false }
                          }
                          margin="none"
                        />
                        {props.isSwiftToggle && (
                          <TagContainer
                            left="194px"
                            style={{ width: 'fit-content' }}
                            bottom="83%"
                          >
                            <Tags
                              text={t('common.label.deferredPaymentDetails')}
                              fontWeight={fontWeights.semiBold}
                              number="42P"
                            />
                          </TagContainer>
                        )}
                      </div>
                    </FormPanelContent>
                  );
                } else if (option.value === Availability.ACCEPTANCE) {
                  nested = (
                    <>
                      <FormPanelContent>
                        <div
                          style={{
                            marginBottom: props.isSwiftToggle ? '-24px' : 0
                          }}
                        >
                          <FormField
                            name={Banks.acceptanceDraftsAt}
                            fieldProps={
                              checkedArg
                                ? { validation: emptyValidation }
                                : { required: false }
                            }
                          />
                          {props.isSwiftToggle && (
                            <TagContainer
                              left="84px"
                              style={{ width: 'fit-content' }}
                              bottom="85%"
                            >
                              <Tags
                                text={t('field_acceptanceDraftsAt...')}
                                fontWeight={fontWeights.semiBold}
                                number="42C"
                              />
                            </TagContainer>
                          )}
                        </div>
                      </FormPanelContent>
                      <FieldAcceptanceDraweeBank
                        noValidation={!checkedArg}
                        isSwiftToggle={props.isSwiftToggle}
                      />
                    </>
                  );
                } else if (option.value === Availability.NEGOTIABLE_CREDIT) {
                  nested = (
                    <FieldAvailableByNegotiation
                      isNegotiationSelected={checkedArg}
                      isSwiftToggle={props.isSwiftToggle}
                    />
                  );
                } else if (option.value === Availability.MIXED_PAYMENT) {
                  nested = (
                    <>
                      <FormPanelContent>
                        <div
                          style={{
                            marginBottom: props.isSwiftToggle ? '-24px' : 0
                          }}
                        >
                          <FormField
                            name={Banks.mixedPaymentDetails}
                            fieldProps={
                              checkedArg
                                ? { validation: emptyValidation }
                                : { required: false }
                            }
                          />
                          {props.isSwiftToggle && (
                            <TagContainer
                              left="178px"
                              style={{ width: 'fit-content' }}
                              bottom="85%"
                            >
                              <Tags
                                text={t('common.label.mixedPaymentDetails')}
                                fontWeight={fontWeights.semiBold}
                                number="42M"
                              />
                            </TagContainer>
                          )}
                        </div>
                      </FormPanelContent>
                      <FormPanelContent>
                        <div
                          style={{
                            marginBottom: props.isSwiftToggle ? '-24px' : 0
                          }}
                        >
                          <FormField
                            name={Banks.mixedPaymentDraftsAt}
                            fieldProps={
                              checkedArg
                                ? { validation: emptyValidation }
                                : { required: false }
                            }
                          />
                          {props.isSwiftToggle && (
                            <TagContainer
                              left="84px"
                              style={{ width: 'fit-content' }}
                              bottom="85%"
                            >
                              <Tags
                                text={t('field_acceptanceDraftsAt...')}
                                fontWeight={fontWeights.semiBold}
                                number="42C"
                              />
                            </TagContainer>
                          )}
                        </div>
                      </FormPanelContent>
                      <FieldMixedPaymentDraweeBank
                        noValidation={!checkedArg}
                        isSwiftToggle={props.isSwiftToggle}
                      />
                    </>
                  );
                }
              }

              return (
                nested && (
                  <FieldNestedBox margin={{ left: 'large', top: 'small' }}>
                    {nested}
                  </FieldNestedBox>
                )
              );
            }) as CheckBoxGroupProps['children']
          }
        }}
      />
    </FormPanelContent>
  );
};

export default FieldAvailableBy;
