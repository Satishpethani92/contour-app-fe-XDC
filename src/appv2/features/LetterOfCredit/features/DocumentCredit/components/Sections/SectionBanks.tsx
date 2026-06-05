import React from 'react';
import {
  FormField,
  FormPanel,
  FormPanelContent
} from 'src/appv2/components/Form';
import { Confirmation, UserParty } from 'src/types';
import { Banks, Sections, Validation } from '../../form';
import { useAppI18nContext } from '../../i18n';
import {
  useFormOptions,
  useFormParty,
  useFormValue,
  useFormValidation,
  useFormReadOnly,
  useFormStatus,
  useFormUser,
  useFormSectionAlerts
} from '../../hooks';
import {
  FieldIssuingBank,
  FieldAdvisingBank,
  FieldAvailableWithBank,
  FieldConfirmingBank,
  FieldAvailableBy
} from '../Fields';

import { useMemo } from 'react';
import useFormUI from '../../hooks/useFormUI';
import { TagContainer, Tags } from '../DocumentCreditForm';
import { fontWeights } from 'src/app/ui/components/Variables';

type SectionBanksProps = {
  readOnly?: boolean;
  isSwiftToggle: boolean;
};

/**
 * @todo
 *
 * Contract-Version - need to check banks version compatible with contract version.
 *
 * Multi-identity - need to allow banks with multi-identity only,
 * if either applicant or beneficiary is v8.0.0 and above.
 */
const SectionBanks = (props: SectionBanksProps) => {
  const t = useAppI18nContext();
  const { fieldReadOnly } = useFormReadOnly();

  const { userFormParty } = useFormUser();
  const { formValue, formValueDefault } = useFormValue();
  const { requiredValidation } = useFormValidation();
  const {
    formPartyKeys: {
      issuingBank,
      advisingBank,
      availableWithBank,
      confirmingBank
    },
    resetPartyFormValue,
    setFormMainFlowType
  } = useFormParty();

  const { hideNestedDefault } = useFormUI();
  const { stateType, isConfirm, isNewApplication, isApplyDC } = useFormStatus();
  const confirmationOptions = useFormOptions(['confirmationOptions']);
  const isShowWaiver = useMemo(() => {
    const isApplicant = userFormParty.applicant;
    const isIssuingBank = userFormParty.issuingBank;
    return (
      isNewApplication ||
      (stateType?.LOCApplicationState &&
        (isApplicant || (isIssuingBank && formValue.waiver)))
    );
  }, [userFormParty, formValue, isNewApplication, stateType]);
  const alerts = useFormSectionAlerts(Sections.banks, [confirmingBank]);

  const isShowConfirmingBank = useMemo(
    () =>
      [Confirmation.WITH, Confirmation.MAY_ADD].includes(
        formValue[Banks.confirmation]
      ) ||
      (!hideNestedDefault &&
        [Confirmation.WITH, Confirmation.MAY_ADD].includes(
          formValueDefault?.[Banks.confirmation]
        )),
    [formValue, formValueDefault, hideNestedDefault]
  );

  return (
    <FormPanel title={t('section', { context: Sections.banks })} {...props}>
      <FieldIssuingBank isSwiftToggle={props.isSwiftToggle} />
      <FormPanelContent separator>
        {isShowWaiver && (
          <FormField
            name={Banks.waiver}
            fieldProps={{
              validation: isApplyDC ? [Validation.isWaiverAllowed] : undefined,
              readOnly: fieldReadOnly(Banks.waiver),
              disabled: !formValue[Banks.waiver] && isApplyDC
            }}
          />
        )}
      </FormPanelContent>
      <FieldAdvisingBank />
      <FieldAvailableWithBank isSwiftToggle={props.isSwiftToggle} />
      <FieldAvailableBy isSwiftToggle={props.isSwiftToggle} />
      <FormPanelContent separator>
        <FormField name={Banks.typeCreditsCondition} />
        <></>
      </FormPanelContent>
      <FormPanelContent alerts={alerts?.[confirmingBank.x500]}>
        <div
          style={{
            width: '49%',
            marginBottom: props.isSwiftToggle ? '-24px' : 0
          }}
        >
          <FormField
            name={Banks.confirmation}
            fieldProps={{
              validation: requiredValidation,
              options: confirmationOptions.options,
              readOnly: fieldReadOnly(
                Banks.confirmation,
                (formValue[issuingBank.x500] &&
                  [
                    formValue[advisingBank.x500],
                    formValue[availableWithBank.x500]
                  ].includes(formValue[issuingBank.x500])) ||
                  isConfirm
              ),
              onChange: (selected: string) => {
                if (selected === Confirmation.WITHOUT) {
                  resetPartyFormValue([UserParty.confirmingBank]);
                  setFormMainFlowType({ [UserParty.confirmingBank]: '' });
                }
              }
            }}
          />
          {props.isSwiftToggle && (
            <TagContainer
              left="200px"
              style={{ width: 'fit-content' }}
              bottom="83%"
            >
              <Tags
                text={t('common.label.confirmationInstructions')}
                fontWeight={fontWeights.semiBold}
                number="49"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
      {isShowConfirmingBank && <FieldConfirmingBank />}
    </FormPanel>
  );
};

export default SectionBanks;
