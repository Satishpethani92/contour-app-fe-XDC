import React from 'react';
import { useCallback, useEffect } from 'react';
import {
  FormField,
  FormPanel,
  FormPanelContent
} from 'src/appv2/components/Form';
import { FlowApplicationDraft, UserParty } from 'src/types';
import { Sections } from '../../form';
import {
  useFormFlow,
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

type SectionCorporatesProps = {
  readOnly?: boolean;
  isSwiftToggle: boolean;
};

const SectionCorporates = (props: SectionCorporatesProps) => {
  const t = useAppI18nContext();
  const { fieldReadOnly } = useFormReadOnly();
  const {
    formPartyKeys: { applicant, beneficiary },
    setPartyFormValue,
    resetPartyFormValue,
    setFormMainFlowType,
    setFormVersion
  } = useFormParty();
  const { flow } = useFormFlow();
  const {
    isExternalPartyDisplayNameFieldHidden,
    getExternalPartyFieldProps,
    updateExternalPartyDisplayName
  } = useFormExternalParty();
  const { requiredValidationForExternalParties, swiftCodeOrEmptyValidation } =
    useFormValidation();
  const alerts = useFormSectionAlerts(Sections.corporates, [beneficiary]);
  const applicantOptions = useFormOptions(['applicantOptions', 'x500', 'name']);
  const externalBeneParty = getExternalPartyFieldProps(UserParty.beneficiary);
  const beneficiaryOptions = useFormOptions([
    'beneficiaryOptions',
    'x500',
    'name',
    [[applicant.x500]]
  ]);
  const { formValue } = useFormValue();

  const referApplicantAddress = useCallback(() => {
    if (
      !formValue[applicant.x500] ||
      flow !== FlowApplicationDraft.CREATE_APPLICATION
    )
      return;

    setPartyFormValue(
      UserParty.applicant,
      formValue[applicant.x500],
      applicantOptions.state
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formValue[applicant.x500]]);

  useEffect(() => {
    referApplicantAddress();
  }, [referApplicantAddress]);

  const showBenePartyX500Field = isExternalPartyDisplayNameFieldHidden(
    UserParty.beneficiary
  );
  const externalPartiesFieldProps = externalBeneParty?.fieldProps;
  return (
    <FormPanel
      title={t('section', { context: Sections.corporates })}
      {...props}
    >
      <FormPanelContent>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FormField
            name={applicant.x500}
            fieldProps={{
              options: applicantOptions.options,
              required: true,
              readOnly: true
            }}
          />
          {props.isSwiftToggle && (
            <TagContainer
              left="90px"
              style={{ width: 'fit-content' }}
              bottom="83%"
            >
              <Tags
                text={t('common.label.applicant')}
                fontWeight={fontWeights.semiBold}
                number="50"
              />
            </TagContainer>
          )}
        </div>
        <FormField name={applicant.legalName} />
      </FormPanelContent>
      <FormPanelContent>
        <FormField name={applicant.lei} />
        <FormField name={applicant.swiftbei} />
      </FormPanelContent>
      <FormPanelContent separator>
        <FormField
          name={applicant.address}
          fieldProps={{
            required: true,
            readOnly: fieldReadOnly(applicant.address)
          }}
        />
        <></>
      </FormPanelContent>
      <FormPanelContent alerts={alerts?.[beneficiary.x500]}>
        {showBenePartyX500Field ? (
          <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
            <FormField
              name={beneficiary.x500}
              fieldProps={{
                required: true,
                readOnly: fieldReadOnly(beneficiary.x500),
                placeholder: t('common.placeholder.pleaseSelect'),
                options: beneficiaryOptions.options,
                onChange: (selected: string) => {
                  setPartyFormValue(
                    UserParty.beneficiary,
                    selected,
                    beneficiaryOptions.state
                  );
                  resetPartyFormValue([
                    UserParty.issuingBank,
                    UserParty.advisingBank,
                    UserParty.availableWithBank,
                    UserParty.confirmingBank
                  ]);
                  setFormVersion({ [UserParty.beneficiary]: selected });
                  setFormMainFlowType({ [UserParty.beneficiary]: selected });
                },
                config: {
                  onSearch: beneficiaryOptions.search
                },
                sortOptionsConfig: {
                  optionsToAvoid: beneficiaryOptions.optionsToAvoidSorting
                }
              }}
            />
            {props.isSwiftToggle && (
              <TagContainer
                left="102px"
                style={{ width: 'fit-content' }}
                bottom="83%"
              >
                <Tags
                  text={t('common.label.beneficiary')}
                  fontWeight={fontWeights.semiBold}
                  number="59"
                />
              </TagContainer>
            )}
          </div>
        ) : (
          <FormField name={beneficiary.externalDisplayName} />
        )}

        <FormField
          name={beneficiary.legalName}
          fieldProps={{
            ...externalPartiesFieldProps,
            validation: requiredValidationForExternalParties(
              UserParty.beneficiary
            )
          }}
          onChange={e =>
            updateExternalPartyDisplayName(beneficiary, e.target.value)
          }
        />
      </FormPanelContent>
      <FormPanelContent>
        <FormField
          name={beneficiary.lei}
          fieldProps={{ ...externalPartiesFieldProps, required: false }}
        />
        <FormField
          name={beneficiary.swiftbei}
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
          name={beneficiary.address}
          fieldProps={{
            required: true,
            readOnly: fieldReadOnly(beneficiary.address),
            validation: requiredValidationForExternalParties(
              UserParty.beneficiary
            )
          }}
        />
        <></>
      </FormPanelContent>
    </FormPanel>
  );
};

export default SectionCorporates;
